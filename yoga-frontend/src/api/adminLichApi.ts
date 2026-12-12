import axiosClient from "./axiosClient";
import type {
  AdminDieuChinhBuoiHocPayload,
  AdminDieuChinhBuoiHocResponse,
  AdminLichFilterParams,
  LichBuoiHocItem,
} from "../types/adminLich";

export const adminLichApi = {
  getLichAdmin: async (
    params: AdminLichFilterParams,
  ): Promise<LichBuoiHocItem[]> => {
    const res = await axiosClient.get<LichBuoiHocItem[]>(
      "/api/admin/buoi-hoc",
      {
        params,
      },
    );
    return res.data;
  },

  dieuChinhBuoiHoc: async (
    buoiHocId: number,
    payload: AdminDieuChinhBuoiHocPayload,
  ): Promise<AdminDieuChinhBuoiHocResponse> => {
    const res = await axiosClient.put<AdminDieuChinhBuoiHocResponse>(
      `/api/admin/buoi-hoc/${buoiHocId}`,
      payload,
    );
    return res.data;
  },
};
