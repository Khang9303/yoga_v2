import { useQuery } from "@tanstack/react-query";
import { chatApi } from "../api/chatApi";

export const CHAT_CONVERSATIONS_QUERY_KEY = ["chat", "conversations"] as const;

export function useConversations(enabled: boolean) {
  return useQuery({
    queryKey: CHAT_CONVERSATIONS_QUERY_KEY,
    queryFn: chatApi.hoiThoai,
    enabled,
    staleTime: 5_000,
  });
}
