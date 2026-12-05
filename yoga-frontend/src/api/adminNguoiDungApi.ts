import axiosClient from "./axiosClient";
import type {
  AdminCreateNhanSuFormValues,
  AdminNguoiDung,
  AdminUpdateNguoiDungFormValues,
  VaiTroCode,
} from "../types/adminNguoiDung";
import type { PageResponse } from "../types/adminPhongTap";

export interface GetAdminNguoiDungParams {
  vaiTro?: VaiTroCode;
  trangThai?: boolean;
  keyword?: string;
  page?: number;
  size?: number;
}

export const adminNguoiDungApi = {
  getList: async (
    params: GetAdminNguoiDungParams,
  ): Promise<PageResponse<AdminNguoiDung>> => {
    const response = await axiosClient.get<PageResponse<AdminNguoiDung>>(
      "/api/admin/nguoi-dung",
      { params },
    );
    return response.data;
  },

  createNhanSu: async (
    payload: AdminCreateNhanSuFormValues,
  ): Promise<AdminNguoiDung> => {
    const response = await axiosClient.post<AdminNguoiDung>(
      "/api/admin/nguoi-dung",
      payload,
    );
    return response.data;
  },

  update: async (
    id: number,
    payload: AdminUpdateNguoiDungFormValues,
  ): Promise<AdminNguoiDung> => {
    const response = await axiosClient.put<AdminNguoiDung>(
      `/api/admin/nguoi-dung/${id}`,
      payload,
    );
    return response.data;
  },

  updateKhoa: async (
    id: number,
    trangThai: boolean,
  ): Promise<AdminNguoiDung> => {
    const response = await axiosClient.patch<AdminNguoiDung>(
      `/api/admin/nguoi-dung/${id}/khoa`,
      { trangThai },
    );
    return response.data;
  },

  resetMatKhau: async (id: number, matKhauMoi: string): Promise<void> => {
    await axiosClient.patch(`/api/admin/nguoi-dung/${id}/mat-khau`, {
      matKhauMoi,
    });
  },
};
