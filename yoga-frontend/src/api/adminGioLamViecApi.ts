import axiosClient from "./axiosClient";
import type {
  AdminGioLamViec,
  AdminGioLamViecFormValues,
} from "../types/adminGioLamViec";

const toApiTime = (hhmm: string): string => {
  const clean = hhmm.trim();
  return clean.length === 5 ? `${clean}:00` : clean;
};

export const adminGioLamViecApi = {
  getList: async (hlvId: number): Promise<AdminGioLamViec[]> => {
    const response = await axiosClient.get<AdminGioLamViec[]>(
      `/api/admin/hlv/${hlvId}/gio-lam-viec`,
    );
    return response.data;
  },

  create: async (
    hlvId: number,
    payload: AdminGioLamViecFormValues,
  ): Promise<AdminGioLamViec> => {
    const response = await axiosClient.post<AdminGioLamViec>(
      `/api/admin/hlv/${hlvId}/gio-lam-viec`,
      {
        thu: payload.thu,
        gioBatDau: toApiTime(payload.gioBatDau),
        gioKetThuc: toApiTime(payload.gioKetThuc),
        trangThai: payload.trangThai,
      },
    );
    return response.data;
  },

  update: async (
    hlvId: number,
    ranhId: number,
    payload: AdminGioLamViecFormValues,
  ): Promise<AdminGioLamViec> => {
    const response = await axiosClient.put<AdminGioLamViec>(
      `/api/admin/hlv/${hlvId}/gio-lam-viec/${ranhId}`,
      {
        thu: payload.thu,
        gioBatDau: toApiTime(payload.gioBatDau),
        gioKetThuc: toApiTime(payload.gioKetThuc),
        trangThai: payload.trangThai,
      },
    );
    return response.data;
  },

  updateTrangThai: async (
    hlvId: number,
    ranhId: number,
    trangThai: boolean,
  ): Promise<AdminGioLamViec> => {
    const response = await axiosClient.patch<AdminGioLamViec>(
      `/api/admin/hlv/${hlvId}/gio-lam-viec/${ranhId}/trang-thai`,
      { trangThai },
    );
    return response.data;
  },

  remove: async (hlvId: number, ranhId: number): Promise<void> => {
    await axiosClient.delete(`/api/admin/hlv/${hlvId}/gio-lam-viec/${ranhId}`);
  },
};
