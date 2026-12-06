import axiosClient from "./axiosClient";
import type {
  DoiMatKhauRequest,
  HocVienHoSoResponse,
  UpdateHocVienHoSoRequest,
} from "../types/hocVienHoSo";

export const hocVienHoSoApi = {
  getHoSo: async (): Promise<HocVienHoSoResponse> => {
    const res = await axiosClient.get<HocVienHoSoResponse>(
      "/api/hoc-vien/me/ho-so",
    );
    return res.data;
  },

  updateHoSo: async (
    payload: UpdateHocVienHoSoRequest,
  ): Promise<HocVienHoSoResponse> => {
    const res = await axiosClient.put<HocVienHoSoResponse>(
      "/api/hoc-vien/me/ho-so",
      payload,
    );
    return res.data;
  },

  doiMatKhau: async (payload: DoiMatKhauRequest): Promise<void> => {
    await axiosClient.put("/api/hoc-vien/me/ho-so/mat-khau", payload);
  },
};
