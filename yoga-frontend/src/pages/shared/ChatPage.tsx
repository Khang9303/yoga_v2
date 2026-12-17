import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Card, Grid } from "antd";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import { useChatContext } from "../../context/ChatProvider";
import { useConversations } from "../../hooks/useConversations";
import { useMessages } from "../../hooks/useMessages";
import {
  ChatWindow,
  ContactPicker,
  ConversationList,
} from "../../components/chat";
import type {
  ChatContact,
  ChatConversation,
  ChatMessage,
} from "../../types/chat";

const { useBreakpoint } = Grid;

function parsePositiveId(raw?: string | null): number | undefined {
  if (!raw) return undefined;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

export const ChatPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const screens = useBreakpoint();
  const [searchParams] = useSearchParams();
  const { nguoiDungId: routePeerIdParam } = useParams<{
    nguoiDungId?: string;
  }>();

  const isDesktop = Boolean(screens.lg);
  const isMobile = !isDesktop;

  const {
    isChatAllowed,
    connected,
    reconnecting,
    setActivePeerId,
    getOptimisticMessages,
    sendMessage,
    markPeerRead,
    markPeerReadOnlyOnError,
    getChatBasePath,
  } = useChatContext();

  const [pickerOpen, setPickerOpen] = useState(false);
  const [draftContacts, setDraftContacts] = useState<
    Record<number, ChatConversation>
  >({});

  const conversationsQuery = useConversations(isChatAllowed);
  const conversations = useMemo(
    () => conversationsQuery.data ?? [],
    [conversationsQuery.data],
  );

  const voiParam = searchParams.get("voi");
  const parsedRoutePeerId = useMemo(
    () => parsePositiveId(routePeerIdParam) ?? parsePositiveId(voiParam),
    [routePeerIdParam, voiParam],
  );

  const selectedPeerId =
    parsedRoutePeerId ??
    (isDesktop && conversations.length > 0
      ? conversations[0].nguoiDungId
      : undefined);

  useEffect(() => {
    setActivePeerId(selectedPeerId ?? null);
    if (selectedPeerId) {
      void markPeerRead(selectedPeerId);
    }
    return () => {
      setActivePeerId(null);
    };
  }, [selectedPeerId, setActivePeerId, markPeerRead]);

  const mergedConversations = useMemo(() => {
    const convMap = new Map<number, ChatConversation>();
    for (const c of conversations) {
      convMap.set(c.nguoiDungId, c);
    }
    for (const d of Object.values(draftContacts)) {
      if (!convMap.has(d.nguoiDungId)) {
        convMap.set(d.nguoiDungId, d);
      }
    }
    return Array.from(convMap.values());
  }, [conversations, draftContacts]);

  const activeConversation = useMemo(
    () => mergedConversations.find((c) => c.nguoiDungId === selectedPeerId),
    [mergedConversations, selectedPeerId],
  );

  const messagesQuery = useMessages(selectedPeerId, isChatAllowed);
  const optimistic = selectedPeerId
    ? getOptimisticMessages(selectedPeerId)
    : [];

  const allMessages = useMemo(() => {
    const msgMap = new Map<string, ChatMessage>();
    const historyIds = new Set<number>();
    const historyClientIds = new Set<string>();

    for (const m of messagesQuery.historyMessages) {
      if (m.tinNhanId > 0) historyIds.add(m.tinNhanId);
      if (m.clientId) historyClientIds.add(m.clientId);
      const key =
        m.tinNhanId > 0 ? `id:${m.tinNhanId}` : `client:${m.clientId}`;
      msgMap.set(key, m);
    }

    for (const m of optimistic) {
      if (m.tinNhanId > 0 && historyIds.has(m.tinNhanId)) continue;
      if (m.clientId && historyClientIds.has(m.clientId)) continue;
      const key =
        m.tinNhanId > 0 ? `id:${m.tinNhanId}` : `client:${m.clientId}`;
      msgMap.set(key, m);
    }

    return Array.from(msgMap.values()).sort((a, b) => {
      const diff =
        new Date(a.thoiGianGui).getTime() - new Date(b.thoiGianGui).getTime();
      return diff !== 0 ? diff : a.tinNhanId - b.tinNhanId;
    });
  }, [messagesQuery.historyMessages, optimistic]);

  const chatBasePath = getChatBasePath();

  const handleSelectPeer = useCallback(
    (peerId: number) => {
      if (isMobile) {
        navigate(`${chatBasePath}/${peerId}`);
      } else {
        navigate(`${chatBasePath}/${peerId}`, { replace: true });
      }
    },
    [isMobile, navigate, chatBasePath],
  );

  const handleBackMobile = useCallback(() => {
    navigate(chatBasePath);
  }, [navigate, chatBasePath]);

  const handleSelectFromPicker = useCallback(
    (contact: ChatContact) => {
      setDraftContacts((prev) => ({
        ...prev,
        [contact.nguoiDungId]: {
          ...contact,
          lastMessage: contact.lastMessage ?? null,
          lastMessageTime: contact.lastMessageTime ?? null,
          unreadCount: contact.unreadCount ?? 0,
        },
      }));
      handleSelectPeer(contact.nguoiDungId);
    },
    [handleSelectPeer],
  );

  const handleSendMessage = useCallback(
    async (text: string) => {
      if (!selectedPeerId) return;
      try {
        await sendMessage(selectedPeerId, text);
      } catch (err: unknown) {
        const status = (err as { response?: { status?: number } })?.response
          ?.status;
        if (status === 403) {
          markPeerReadOnlyOnError(
            selectedPeerId,
            "Bạn chưa thể nhắn tin cho người này",
          );
        }
      }
    },
    [selectedPeerId, sendMessage, markPeerReadOnlyOnError],
  );

  const handleRetryMessage = useCallback(
    async (msg: ChatMessage) => {
      if (!selectedPeerId) return;
      await sendMessage(selectedPeerId, msg.noiDung, msg.clientId ?? undefined);
    },
    [selectedPeerId, sendMessage],
  );

  if (!isChatAllowed) {
    return (
      <Alert
        type="warning"
        showIcon
        message="Chức năng nhắn tin chỉ áp dụng cho Học viên, Huấn luyện viên và Lễ tân."
      />
    );
  }

  return (
    <>
      <Card
        styles={{ body: { padding: 0 } }}
        style={{
          borderRadius: 12,
          borderColor: "#E4E1D8",
          overflow: "hidden",
        }}
      >
        {isDesktop ? (
          <div style={{ display: "flex", minHeight: 580 }}>
            <div
              style={{
                width: 320,
                flexShrink: 0,
                borderRight: "1px solid #E4E1D8",
              }}
            >
              <ConversationList
                currentRole={user?.vaiTro}
                conversations={mergedConversations}
                selectedPeerId={selectedPeerId}
                isLoading={conversationsQuery.isLoading}
                isError={conversationsQuery.isError}
                onRetry={() => conversationsQuery.refetch()}
                onSelectPeer={handleSelectPeer}
                onOpenNewChat={() => setPickerOpen(true)}
              />
            </div>

            <ChatWindow
              currentUserId={user?.id}
              currentRole={user?.vaiTro}
              conversation={activeConversation}
              messages={allMessages}
              isLoadingMessages={messagesQuery.isLoading}
              isMessagesError={messagesQuery.isError}
              hasMoreOlder={messagesQuery.hasMoreOlder}
              isLoadingOlder={messagesQuery.isLoadingOlder}
              onLoadOlder={messagesQuery.loadOlder}
              onRetryLoadMessages={() => messagesQuery.refetch()}
              onSendMessage={handleSendMessage}
              onRetryMessage={handleRetryMessage}
              onOpenNewChat={() => setPickerOpen(true)}
              isMobile={false}
              connected={connected}
              reconnecting={reconnecting}
            />
          </div>
        ) : parsedRoutePeerId ? (
          <ChatWindow
            currentUserId={user?.id}
            currentRole={user?.vaiTro}
            conversation={activeConversation}
            messages={allMessages}
            isLoadingMessages={messagesQuery.isLoading}
            isMessagesError={messagesQuery.isError}
            hasMoreOlder={messagesQuery.hasMoreOlder}
            isLoadingOlder={messagesQuery.isLoadingOlder}
            onLoadOlder={messagesQuery.loadOlder}
            onRetryLoadMessages={() => messagesQuery.refetch()}
            onSendMessage={handleSendMessage}
            onRetryMessage={handleRetryMessage}
            onOpenNewChat={() => setPickerOpen(true)}
            onBackMobile={handleBackMobile}
            isMobile={true}
            connected={connected}
            reconnecting={reconnecting}
          />
        ) : (
          <div style={{ minHeight: "72vh" }}>
            <ConversationList
              currentRole={user?.vaiTro}
              conversations={mergedConversations}
              selectedPeerId={selectedPeerId}
              isLoading={conversationsQuery.isLoading}
              isError={conversationsQuery.isError}
              onRetry={() => conversationsQuery.refetch()}
              onSelectPeer={handleSelectPeer}
              onOpenNewChat={() => setPickerOpen(true)}
            />
          </div>
        )}
      </Card>

      <ContactPicker
        open={pickerOpen}
        isMobile={isMobile}
        currentRole={user?.vaiTro}
        onClose={() => setPickerOpen(false)}
        onSelectContact={handleSelectFromPicker}
      />
    </>
  );
};

export default ChatPage;
