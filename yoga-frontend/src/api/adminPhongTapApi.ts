import axiosClient from "./axiosClient";
import type {
  AdminPhongTap,
  AdminPhongTapFormValues,
  PageResponse,
} from "../types/adminPhongTap";

export interface GetAdminPhongTapParams {
  keyword?: string;
  trangThai?: boolean;
  page?: number;
  size?: number;
}

export const adminPhongTapApi = {
  getList: async (
    params: GetAdminPhongTapParams,
  ): Promise<PageResponse<AdminPhongTap>> => {
    const response = await axiosClient.get<PageResponse<AdminPhongTap>>(
      "/api/admin/phong-tap",
      { params },
    );
    return response.data;
  },

  create: async (payload: AdminPhongTapFormValues): Promise<AdminPhongTap> => {
    const response = await axiosClient.post<AdminPhongTap>(
      "/api/admin/phong-tap",
      payload,
    );
    return response.data;
  },

  update: async (
    id: number,
    payload: AdminPhongTapFormValues,
  ): Promise<AdminPhongTap> => {
    const response = await axiosClient.put<AdminPhongTap>(
      `/api/admin/phong-tap/${id}`,
      payload,
    );
    return response.data;
  },

  updateTrangThai: async (
    id: number,
    trangThai: boolean,
  ): Promise<AdminPhongTap> => {
    const response = await axiosClient.patch<AdminPhongTap>(
      `/api/admin/phong-tap/${id}/trang-thai`,
      { trangThai },
    );
    return response.data;
  },
};
