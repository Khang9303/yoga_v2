import axiosClient from "./axiosClient";
import type { ChatContact, ChatMessage } from "../types/chat";

export const chatApi = {
  getContacts: async (): Promise<ChatContact[]> => {
    const res = await axiosClient.get<ChatContact[]>("/api/chat/contacts");
    return res.data;
  },

  getMessages: async (otherUserId: number): Promise<ChatMessage[]> => {
    const res = await axiosClient.get<ChatMessage[]>(
      `/api/chat/messages/${otherUserId}`,
    );
    return res.data;
  },

  sendMessage: async (
    nguoiNhanId: number,
    noiDung: string,
  ): Promise<ChatMessage> => {
    const res = await axiosClient.post<ChatMessage>("/api/chat/messages", {
      nguoiNhanId,
      noiDung,
    });
    return res.data;
  },
};
