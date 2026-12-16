import axiosClient from "./axiosClient";
import type {
  ChatContact,
  ChatConversation,
  ChatMessagesPage,
} from "../types/chat";

export const chatApi = {
  lienHe: async (keyword?: string): Promise<ChatContact[]> => {
    const res = await axiosClient.get<ChatContact[]>("/api/chat/lien-he", {
      params:
        keyword && keyword.trim() ? { keyword: keyword.trim() } : undefined,
    });
    return res.data;
  },

  hoiThoai: async (): Promise<ChatConversation[]> => {
    const res = await axiosClient.get<ChatConversation[]>(
      "/api/chat/hoi-thoai",
    );
    return res.data;
  },

  tinNhan: async (
    voiNguoiId: number,
    page = 0,
    size = 30,
  ): Promise<ChatMessagesPage> => {
    const res = await axiosClient.get<ChatMessagesPage>("/api/chat/tin-nhan", {
      params: { voiNguoiId, page, size },
    });
    return res.data;
  },

  daDoc: async (voiNguoiId: number): Promise<number> => {
    const res = await axiosClient.post<{ updated?: number }>(
      "/api/chat/da-doc",
      null,
      {
        params: { voiNguoiId },
      },
    );
    return res.data?.updated ?? 0;
  },

  chuaDocSoLuong: async (): Promise<number> => {
    const res = await axiosClient.get<{ unreadCount?: number }>(
      "/api/chat/chua-doc/so-luong",
    );
    return res.data?.unreadCount ?? 0;
  },
};
