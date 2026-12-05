import axiosClient from "./axiosClient";
import type {
  AdminKhoaHoc,
  AdminKhoaHocFormValues,
  LoaiKhoaHoc,
} from "../types/adminKhoaHoc";
import type { PageResponse } from "../types/adminPhongTap";

export interface GetAdminKhoaHocParams {
  keyword?: string;
  loai?: LoaiKhoaHoc;
  trangThai?: boolean;
  page?: number;
  size?: number;
}

export const adminKhoaHocApi = {
  getList: async (
    params: GetAdminKhoaHocParams,
  ): Promise<PageResponse<AdminKhoaHoc>> => {
    const response = await axiosClient.get<PageResponse<AdminKhoaHoc>>(
      "/api/admin/khoa-hoc",
      { params },
    );
    return response.data;
  },

  create: async (payload: AdminKhoaHocFormValues): Promise<AdminKhoaHoc> => {
    const response = await axiosClient.post<AdminKhoaHoc>(
      "/api/admin/khoa-hoc",
      payload,
    );
    return response.data;
  },

  update: async (
    id: number,
    payload: AdminKhoaHocFormValues,
  ): Promise<AdminKhoaHoc> => {
    const response = await axiosClient.put<AdminKhoaHoc>(
      `/api/admin/khoa-hoc/${id}`,
      payload,
    );
    return response.data;
  },

  updateTrangThai: async (
    id: number,
    trangThai: boolean,
  ): Promise<AdminKhoaHoc> => {
    const response = await axiosClient.patch<AdminKhoaHoc>(
      `/api/admin/khoa-hoc/${id}/trang-thai`,
      { trangThai },
    );
    return response.data;
  },
};
