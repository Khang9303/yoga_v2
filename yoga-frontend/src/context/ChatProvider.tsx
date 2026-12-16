import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { notification } from "antd";
import { useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { chatApi } from "../api/chatApi";
import { useChatSocket } from "../hooks/useChatSocket";
import { CHAT_UNREAD_QUERY_KEY, useUnreadCount } from "../hooks/useUnreadCount";
import { CHAT_CONVERSATIONS_QUERY_KEY } from "../hooks/useConversations";
import { chatMessagesQueryKey } from "../hooks/useMessages";
import type {
  ChatConversation,
  ChatMessage,
  ChatMessagesPage,
} from "../types/chat";

export interface ChatContextValue {
  isChatAllowed: boolean;
  unreadCount: number;
  connected: boolean;
  reconnecting: boolean;
  activePeerId: number | null;
  setActivePeerId: (peerId: number | null) => void;
  getOptimisticMessages: (peerId: number) => ChatMessage[];
  sendMessage: (
    peerId: number,
    noiDung: string,
    existingClientId?: string,
  ) => Promise<void>;
  markPeerRead: (peerId: number) => Promise<void>;
  markPeerReadOnlyOnError: (peerId: number, reason: string) => void;
  getChatBasePath: () => string;
}

const ChatContext = createContext<ChatContextValue | null>(null);

function generateClientId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `client-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const location = useLocation();
  const navigate = useNavigate();

  const isChatAllowed = Boolean(
    user?.id &&
    user?.vaiTro &&
    ["ROLE_HOC_VIEN", "ROLE_HLV", "ROLE_LE_TAN"].includes(user.vaiTro),
  );

  const [activePeerId, setActivePeerIdState] = useState<number | null>(null);
  const [localMessagesByPeer, setLocalMessagesByPeer] = useState<
    Record<number, ChatMessage[]>
  >({});

  const activePeerRef = useRef<number | null>(null);
  const pathnameRef = useRef<string>(location.pathname);
  const baseTitleRef = useRef<string>(document.title || "Yoga Studio");
  const debounceTimersRef = useRef<Record<number, number>>({});

  useEffect(() => {
    pathnameRef.current = location.pathname;
    if (
      !location.pathname.includes("/tin-nhan") &&
      !location.pathname.includes("/chat")
    ) {
      baseTitleRef.current = document.title || "Yoga Studio";
    }
  }, [location.pathname]);

  const setActivePeerId = (peerId: number | null) => {
    activePeerRef.current = peerId;
    setActivePeerIdState(peerId);
  };

  const unreadQuery = useUnreadCount(isChatAllowed);
  const unreadCount = unreadQuery.data ?? 0;

  useEffect(() => {
    if (!isChatAllowed) {
      document.title = baseTitleRef.current;
      return;
    }
    if (unreadCount > 0) {
      document.title = `(${unreadCount}) Tin nhắn`;
    } else {
      document.title = baseTitleRef.current;
    }
  }, [isChatAllowed, unreadCount]);

  const getChatBasePath = () => {
    if (user?.vaiTro === "ROLE_HLV") return "/huan-luyen-vien/tin-nhan";
    if (user?.vaiTro === "ROLE_LE_TAN") return "/le-tan/tin-nhan";
    return "/hoc-vien/tin-nhan";
  };

  const markPeerRead = async (peerId: number) => {
    if (!isChatAllowed || !peerId) return;

    if (debounceTimersRef.current[peerId]) {
      window.clearTimeout(debounceTimersRef.current[peerId]);
    }

    debounceTimersRef.current[peerId] = window.setTimeout(async () => {
      try {
        await chatApi.daDoc(peerId);

        queryClient.setQueryData<ChatConversation[]>(
          CHAT_CONVERSATIONS_QUERY_KEY,
          (old) =>
            old?.map((c) =>
              c.nguoiDungId === peerId ? { ...c, unreadCount: 0 } : c,
            ),
        );

        queryClient.setQueryData<{ pages: ChatMessagesPage[] }>(
          chatMessagesQueryKey(peerId),
          (old) => {
            if (!old?.pages) return old;
            return {
              ...old,
              pages: old.pages.map((pg) => ({
                ...pg,
                content: pg.content.map((m) =>
                  m.nguoiGuiId === peerId
                    ? { ...m, daDoc: true, sendStatus: "READ" as const }
                    : m,
                ),
              })),
            };
          },
        );

        setLocalMessagesByPeer((prev) => ({
          ...prev,
          [peerId]: (prev[peerId] ?? []).map((m) =>
            m.nguoiGuiId === peerId
              ? { ...m, daDoc: true, sendStatus: "READ" as const }
              : m,
          ),
        }));

        queryClient.invalidateQueries({ queryKey: CHAT_UNREAD_QUERY_KEY });
      } catch {
        // Bỏ qua lỗi tạm thời khi đánh dấu đã đọc
      }
    }, 300);
  };

  const upsertMessageIntoCache = (incoming: ChatMessage) => {
    if (!user?.id) return;
    const isMine = incoming.nguoiGuiId === user.id;
    const peerId = isMine ? incoming.nguoiNhanId : incoming.nguoiGuiId;

    setLocalMessagesByPeer((prev) => {
      const list = prev[peerId] ?? [];
      const filtered = incoming.clientId
        ? list.filter((item) => item.clientId !== incoming.clientId)
        : list;

      if (filtered.some((item) => item.tinNhanId === incoming.tinNhanId)) {
        return {
          ...prev,
          [peerId]: filtered,
        };
      }

      const normalized: ChatMessage = {
        ...incoming,
        sendStatus: incoming.daDoc ? "READ" : "SENT",
      };

      return {
        ...prev,
        [peerId]: [...filtered, normalized],
      };
    });

    const isViewingThisThread =
      activePeerRef.current === peerId &&
      (pathnameRef.current.includes("/tin-nhan") ||
        pathnameRef.current.includes("/chat")) &&
      document.visibilityState === "visible";

    queryClient.setQueryData<ChatConversation[]>(
      CHAT_CONVERSATIONS_QUERY_KEY,
      (old) => {
        const currentList = old ? [...old] : [];
        const idx = currentList.findIndex((c) => c.nguoiDungId === peerId);

        if (idx >= 0) {
          const target = currentList[idx];
          const nextUnread = isMine
            ? target.unreadCount
            : isViewingThisThread
              ? 0
              : target.unreadCount + 1;

          const updatedConv: ChatConversation = {
            ...target,
            lastMessage: incoming.noiDung,
            lastMessageTime: incoming.thoiGianGui,
            unreadCount: nextUnread,
          };
          currentList.splice(idx, 1);
          return [updatedConv, ...currentList];
        }

        return currentList;
      },
    );

    if (!isMine) {
      if (isViewingThisThread) {
        void markPeerRead(peerId);
      } else {
        queryClient.setQueryData<number>(
          CHAT_UNREAD_QUERY_KEY,
          (prev = 0) => prev + 1,
        );
        const notifKey = `chat-msg-${incoming.tinNhanId}`;
        notification.info({
          key: notifKey,
          message: `Tin nhắn mới từ ${incoming.tenNguoiGui}`,
          description: incoming.noiDung,
          placement: "bottomRight",
          duration: 5,
          style: { cursor: "pointer" },
          onClick: () => {
            notification.destroy(notifKey);
            setActivePeerId(peerId);
            navigate(`${getChatBasePath()}/${peerId}`);
          },
        });
      }
    }
  };

  const handleReconnectSync = () => {
    if (!isChatAllowed) return;
    queryClient.invalidateQueries({ queryKey: CHAT_CONVERSATIONS_QUERY_KEY });
    queryClient.invalidateQueries({ queryKey: CHAT_UNREAD_QUERY_KEY });
    if (activePeerRef.current) {
      queryClient.invalidateQueries({
        queryKey: chatMessagesQueryKey(activePeerRef.current),
      });
    }
  };

  const { connected, reconnecting, publishMessage } = useChatSocket({
    enabled: isChatAllowed,
    onMessage: upsertMessageIntoCache,
    onReconnect: handleReconnectSync,
  });

  const sendMessage = async (
    peerId: number,
    noiDung: string,
    existingClientId?: string,
  ) => {
    if (!user?.id || !isChatAllowed) return;
    const trimmed = noiDung.trim();
    if (!trimmed) return;

    const clientId = existingClientId || generateClientId();
    const optimisticMsg: ChatMessage = {
      tinNhanId: existingClientId
        ? -Date.now()
        : -Math.floor(Math.random() * 1_000_000_000),
      clientId,
      nguoiGuiId: user.id,
      tenNguoiGui: user.hoTen || "Tôi",
      nguoiNhanId: peerId,
      tenNguoiNhan: "",
      noiDung: trimmed,
      thoiGianGui: new Date().toISOString(),
      daDoc: false,
      sendStatus: "SENDING",
    };

    setLocalMessagesByPeer((prev) => {
      const list = prev[peerId] ?? [];
      const withoutOld = existingClientId
        ? list.filter((m) => m.clientId !== existingClientId)
        : list;
      return {
        ...prev,
        [peerId]: [...withoutOld, optimisticMsg],
      };
    });

    const published = publishMessage({
      nguoiNhanId: peerId,
      noiDung: trimmed,
      clientId,
    });

    if (!published) {
      setLocalMessagesByPeer((prev) => ({
        ...prev,
        [peerId]: (prev[peerId] ?? []).map((m) =>
          m.clientId === clientId
            ? {
                ...m,
                sendStatus: "ERROR" as const,
                errorMessage: "Mất kết nối máy chủ chat. Nhấn Gửi lại.",
              }
            : m,
        ),
      }));
    }
  };

  const markPeerReadOnlyOnError = (peerId: number, reason: string) => {
    queryClient.setQueryData<ChatConversation[]>(
      CHAT_CONVERSATIONS_QUERY_KEY,
      (old) =>
        old?.map((c) =>
          c.nguoiDungId === peerId
            ? {
                ...c,
                coTheGui: false,
                lyDoKhongGui: reason || "Bạn chưa thể nhắn tin cho người này",
              }
            : c,
        ),
    );
    setLocalMessagesByPeer((prev) => ({
      ...prev,
      [peerId]: (prev[peerId] ?? []).map((m) =>
        m.sendStatus === "SENDING"
          ? {
              ...m,
              sendStatus: "ERROR" as const,
              errorMessage: "Bạn chưa thể nhắn tin cho người này",
            }
          : m,
      ),
    }));
  };

  const getOptimisticMessages = (peerId: number) =>
    localMessagesByPeer[peerId] ?? [];

  const value: ChatContextValue = {
    isChatAllowed,
    unreadCount,
    connected,
    reconnecting,
    activePeerId,
    setActivePeerId,
    getOptimisticMessages,
    sendMessage,
    markPeerRead,
    markPeerReadOnlyOnError,
    getChatBasePath,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export function useChatContext(): ChatContextValue {
  const ctx = useContext(ChatContext);
  if (!ctx) {
    throw new Error("useChatContext phải được dùng bên trong ChatProvider");
  }
  return ctx;
}
