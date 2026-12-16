import React, { useEffect, useState } from "react";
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
  const conversations = conversationsQuery.data ?? [];

  const voiParam = searchParams.get("voi");
  let parsedRoutePeerId: number | undefined;
  if (routePeerIdParam) {
    const n = Number(routePeerIdParam);
    if (Number.isFinite(n) && n > 0) parsedRoutePeerId = n;
  } else if (voiParam) {
    const n = Number(voiParam);
    if (Number.isFinite(n) && n > 0) parsedRoutePeerId = n;
  }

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

  const convMap = new Map<number, ChatConversation>();
  for (const c of conversations) {
    convMap.set(c.nguoiDungId, c);
  }
  for (const d of Object.values(draftContacts)) {
    if (!convMap.has(d.nguoiDungId)) {
      convMap.set(d.nguoiDungId, d);
    }
  }
  const mergedConversations = Array.from(convMap.values());

  const activeConversation = mergedConversations.find(
    (c) => c.nguoiDungId === selectedPeerId,
  );

  const messagesQuery = useMessages(selectedPeerId, isChatAllowed);

  const optimistic = selectedPeerId
    ? getOptimisticMessages(selectedPeerId)
    : [];
  const msgMap = new Map<string, ChatMessage>();
  for (const m of messagesQuery.historyMessages) {
    const key = m.clientId ? `client:${m.clientId}` : `id:${m.tinNhanId}`;
    msgMap.set(key, m);
  }
  for (const m of optimistic) {
    const key = m.clientId ? `client:${m.clientId}` : `id:${m.tinNhanId}`;
    msgMap.set(key, m);
  }

  const allMessages = Array.from(msgMap.values()).sort((a, b) => {
    const diff =
      new Date(a.thoiGianGui).getTime() - new Date(b.thoiGianGui).getTime();
    return diff !== 0 ? diff : a.tinNhanId - b.tinNhanId;
  });

  const handleSelectPeer = (peerId: number) => {
    const base = getChatBasePath();
    if (isMobile) {
      navigate(`${base}/${peerId}`);
    } else {
      navigate(`${base}/${peerId}`, { replace: true });
    }
  };

  const handleBackMobile = () => {
    navigate(getChatBasePath());
  };

  const handleSelectFromPicker = (contact: ChatContact) => {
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
  };

  const handleSendMessage = async (text: string) => {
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
  };

  const handleRetryMessage = async (msg: ChatMessage) => {
    if (!selectedPeerId) return;
    await sendMessage(selectedPeerId, msg.noiDung, msg.clientId ?? undefined);
  };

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
