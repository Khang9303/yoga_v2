import { useInfiniteQuery } from "@tanstack/react-query";
import { chatApi } from "../api/chatApi";
import type { ChatMessage } from "../types/chat";

export const chatMessagesQueryKey = (peerId?: number) =>
  ["chat", "messages", peerId] as const;

export function useMessages(peerId?: number, enabled = true) {
  const query = useInfiniteQuery({
    queryKey: chatMessagesQueryKey(peerId),
    queryFn: ({ pageParam = 0 }) => chatApi.tinNhan(peerId!, pageParam, 30),
    initialPageParam: 0,
    getNextPageParam: (lastPage) =>
      lastPage.last ? undefined : lastPage.number + 1,
    enabled: Boolean(peerId) && enabled,
  });

  const msgMap = new Map<number, ChatMessage>();
  if (query.data?.pages) {
    for (const pg of query.data.pages) {
      for (const msg of pg.content ?? []) {
        msgMap.set(msg.tinNhanId, {
          ...msg,
          sendStatus: msg.daDoc ? "READ" : "SENT",
        });
      }
    }
  }

  const historyMessages = Array.from(msgMap.values()).sort((a, b) => {
    const diff =
      new Date(a.thoiGianGui).getTime() - new Date(b.thoiGianGui).getTime();
    return diff !== 0 ? diff : a.tinNhanId - b.tinNhanId;
  });

  return {
    ...query,
    historyMessages,
    hasMoreOlder: Boolean(query.hasNextPage),
    loadOlder: query.fetchNextPage,
    isLoadingOlder: query.isFetchingNextPage,
  };
}
