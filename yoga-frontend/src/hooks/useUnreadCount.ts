import { useQuery } from "@tanstack/react-query";
import { chatApi } from "../api/chatApi";

export const CHAT_UNREAD_QUERY_KEY = ["chat", "unread-count"] as const;

export function useUnreadCount(enabled: boolean) {
  return useQuery({
    queryKey: CHAT_UNREAD_QUERY_KEY,
    queryFn: chatApi.chuaDocSoLuong,
    enabled,
    staleTime: 10_000,
  });
}
