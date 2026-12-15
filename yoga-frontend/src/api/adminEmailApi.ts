import axiosClient from "./axiosClient";
import type {
  GuiThongBaoEmailPayload,
  PageResponse,
  ThongBaoEmailItem,
} from "../types/adminEmail";

export interface AdminEmailListParams {
  trangThai?: string;
  loaiThongBao?: string;
  keyword?: string;
  page?: number;
  size?: number;
}

export const adminEmailApi = {
  getList: async (
    params: AdminEmailListParams,
  ): Promise<PageResponse<ThongBaoEmailItem>> => {
    const res = await axiosClient.get<PageResponse<ThongBaoEmailItem>>(
      "/api/admin/email",
      { params },
    );
    return res.data;
  },

  getDetail: async (id: number): Promise<ThongBaoEmailItem> => {
    const res = await axiosClient.get<ThongBaoEmailItem>(
      `/api/admin/email/${id}`,
    );
    return res.data;
  },

  sendNew: async (
    payload: GuiThongBaoEmailPayload,
  ): Promise<ThongBaoEmailItem> => {
    const res = await axiosClient.post<ThongBaoEmailItem>(
      "/api/admin/email",
      payload,
    );
    return res.data;
  },

  retrySend: async (id: number): Promise<ThongBaoEmailItem> => {
    const res = await axiosClient.post<ThongBaoEmailItem>(
      `/api/admin/email/${id}/gui-lai`,
    );
    return res.data;
  },
};
