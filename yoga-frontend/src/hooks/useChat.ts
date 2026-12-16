import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { chatApi } from "../api/chatApi";

export function useChat(currentUserId?: number, keyword = "") {
  const queryClient = useQueryClient();

  const contactsQuery = useQuery({
    queryKey: ["chat", "contacts", currentUserId, keyword],
    queryFn: () => chatApi.lienHe(keyword),
    enabled: Boolean(currentUserId),
  });

  const conversationsQuery = useQuery({
    queryKey: ["chat", "conversations", currentUserId],
    queryFn: chatApi.hoiThoai,
    enabled: Boolean(currentUserId),
  });

  const unreadQuery = useQuery({
    queryKey: ["chat", "unread-count", currentUserId],
    queryFn: chatApi.chuaDocSoLuong,
    enabled: Boolean(currentUserId),
  });

  const markReadMutation = useMutation({
    mutationFn: (voiNguoiId: number) => chatApi.daDoc(voiNguoiId),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["chat", "conversations"],
      });
      void queryClient.invalidateQueries({
        queryKey: ["chat", "unread-count"],
      });
    },
  });

  return {
    contacts: contactsQuery.data ?? [],
    isLoadingContacts: contactsQuery.isLoading,
    contactsError: contactsQuery.error,
    conversations: conversationsQuery.data ?? [],
    isLoadingConversations: conversationsQuery.isLoading,
    totalUnread: unreadQuery.data ?? 0,
    markConversationRead: markReadMutation.mutateAsync,
  };
}
