import axiosClient from "./axiosClient";
import type {
  AdminCreateLopHocFormValues,
  AdminUpdateLopHocFormValues,
  LopHocItem,
  TrangThaiLopHoc,
} from "../types/adminLopHoc";
import type { PageResponse } from "../types/adminPhongTap";

export interface GetAdminLopHocParams {
  keyword?: string;
  trangThai?: TrangThaiLopHoc;
  page?: number;
  size?: number;
}

const toApiTime = (hhmm: string): string => {
  const trimmed = hhmm.trim();
  return trimmed.length === 5 ? `${trimmed}:00` : trimmed;
};

export const adminLopHocApi = {
  getList: async (
    params: GetAdminLopHocParams,
  ): Promise<PageResponse<LopHocItem>> => {
    const response = await axiosClient.get<PageResponse<LopHocItem>>(
      "/api/admin/lop-hoc",
      { params },
    );
    return response.data;
  },

  getDetail: async (id: number): Promise<LopHocItem> => {
    const response = await axiosClient.get<LopHocItem>(
      `/api/admin/lop-hoc/${id}`,
    );
    return response.data;
  },

  createAndGenerate: async (
    payload: AdminCreateLopHocFormValues,
  ): Promise<LopHocItem> => {
    const response = await axiosClient.post<LopHocItem>("/api/admin/lop-hoc", {
      khoaHocId: payload.khoaHocId,
      hlvId: payload.hlvId,
      phongId: payload.phongId,
      tenLop: payload.tenLop.trim(),
      ngayBatDau: payload.ngayBatDau,
      thuTrongTuan: [...payload.thuTrongTuan].sort((a, b) => a - b),
      gioBatDau: toApiTime(payload.gioBatDau),
      gioKetThuc: toApiTime(payload.gioKetThuc),
      soHocVienToiDa: payload.soHocVienToiDa,
      xuLyXungDot: payload.xuLyXungDot,
    });
    return response.data;
  },

  updateStatus: async (
    id: number,
    trangThai: TrangThaiLopHoc,
  ): Promise<LopHocItem> => {
    const response = await axiosClient.patch<LopHocItem>(
      `/api/admin/lop-hoc/${id}/trang-thai`,
      { trangThai },
    );
    return response.data;
  },

  update: async (
    id: number,
    payload: AdminUpdateLopHocFormValues,
  ): Promise<LopHocItem> => {
    const response = await axiosClient.put<LopHocItem>(
      `/api/admin/lop-hoc/${id}`,
      {
        hlvId: payload.hlvId,
        phongId: payload.phongId,
        tenLop: payload.tenLop.trim(),
        ngayBatDau: payload.ngayBatDau,
        thuTrongTuan: [...payload.thuTrongTuan].sort((a, b) => a - b),
        gioBatDau: toApiTime(payload.gioBatDau),
        gioKetThuc: toApiTime(payload.gioKetThuc),
        soHocVienToiDa: payload.soHocVienToiDa,
        xuLyXungDot: payload.xuLyXungDot,
      },
    );
    return response.data;
  },
};
