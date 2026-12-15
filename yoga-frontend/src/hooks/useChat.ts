import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import { chatApi } from "../api/chatApi";
import type { ChatMessage } from "../types/chat";

const WS_URL =
  (import.meta.env.VITE_API_BASE_URL || "http://localhost:8080").replace(
    /\/api\/?$/,
    "",
  ) + "/ws-chat";

export function useChat(currentUserId?: number, selectedUserId?: number) {
  const queryClient = useQueryClient();
  const [extraMessages, setExtraMessages] = useState<
    Record<number, ChatMessage[]>
  >({});
  const clientRef = useRef<Client | null>(null);

  const contactsQuery = useQuery({
    queryKey: ["chat-contacts"],
    queryFn: chatApi.getContacts,
    enabled: Boolean(currentUserId),
  });

  const historyQuery = useQuery({
    queryKey: ["chat-messages", selectedUserId],
    queryFn: () => chatApi.getMessages(selectedUserId!),
    enabled: Boolean(currentUserId && selectedUserId),
  });

  const appendUniqueMessage = useCallback(
    (peerId: number, msg: ChatMessage) => {
      setExtraMessages((prev) => {
        const currentList = prev[peerId] ?? [];
        if (currentList.some((m) => m.tinNhanId === msg.tinNhanId)) {
          return prev;
        }
        return {
          ...prev,
          [peerId]: [...currentList, msg],
        };
      });
    },
    [],
  );

  useEffect(() => {
    if (!currentUserId) return;

    const stompClient = new Client({
      webSocketFactory: () => new SockJS(WS_URL),
      reconnectDelay: 4000,
      onConnect: () => {
        stompClient.subscribe(`/topic/chat.${currentUserId}`, (frame) => {
          const incoming: ChatMessage = JSON.parse(frame.body);
          const peerId =
            incoming.nguoiGuiId === currentUserId
              ? incoming.nguoiNhanId
              : incoming.nguoiGuiId;

          appendUniqueMessage(peerId, incoming);
          queryClient.invalidateQueries({ queryKey: ["chat-contacts"] });
        });
      },
    });

    stompClient.activate();
    clientRef.current = stompClient;

    return () => {
      stompClient.deactivate();
      clientRef.current = null;
    };
  }, [currentUserId, queryClient, appendUniqueMessage]);

  const sendMutation = useMutation({
    mutationFn: ({
      nguoiNhanId,
      noiDung,
    }: {
      nguoiNhanId: number;
      noiDung: string;
    }) => chatApi.sendMessage(nguoiNhanId, noiDung),
    onSuccess: (created) => {
      appendUniqueMessage(created.nguoiNhanId, created);
      queryClient.invalidateQueries({ queryKey: ["chat-contacts"] });
    },
  });

  const messages = useMemo(() => {
    const history = historyQuery.data ?? [];
    if (!selectedUserId) return [];
    const extras = extraMessages[selectedUserId] ?? [];
    const map = new Map<number, ChatMessage>();

    for (const m of history) {
      map.set(m.tinNhanId, m);
    }
    for (const m of extras) {
      map.set(m.tinNhanId, m);
    }

    return Array.from(map.values()).sort((a, b) => a.tinNhanId - b.tinNhanId);
  }, [historyQuery.data, extraMessages, selectedUserId]);

  return {
    contacts: contactsQuery.data ?? [],
    isLoadingContacts: contactsQuery.isLoading,
    contactsError: contactsQuery.error,
    messages,
    isLoadingMessages: historyQuery.isLoading,
    messagesError: historyQuery.error,
    sendMessage: sendMutation.mutateAsync,
    isSending: sendMutation.isPending,
  };
}
