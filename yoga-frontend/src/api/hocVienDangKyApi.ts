import axiosClient from "./axiosClient";
import type {
  DangKyLopRequest,
  DangKyLopResponse,
} from "../types/hocVienDangKy";

export const hocVienDangKyApi = {
  dangKyLop: async (payload: DangKyLopRequest): Promise<DangKyLopResponse> => {
    const res = await axiosClient.post<DangKyLopResponse>(
      "/api/hoc-vien/dang-ky-lop",
      payload,
    );
    return res.data;
  },

  getDanhSachDangKy: async (): Promise<DangKyLopResponse[]> => {
    const res = await axiosClient.get<DangKyLopResponse[]>(
      "/api/hoc-vien/dang-ky",
    );
    return res.data;
  },

  getChiTietDangKy: async (id: number): Promise<DangKyLopResponse> => {
    const res = await axiosClient.get<DangKyLopResponse>(
      `/api/hoc-vien/dang-ky/${id}`,
    );
    return res.data;
  },

  huyDangKy: async (id: number): Promise<DangKyLopResponse> => {
    const res = await axiosClient.post<DangKyLopResponse>(
      `/api/hoc-vien/dang-ky/${id}/huy`,
    );
    return res.data;
  },
};
