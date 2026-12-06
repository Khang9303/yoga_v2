import axiosClient from "./axiosClient";
import type {
  HocVienDiemDanhItemResponse,
  HocVienGoiTapResponse,
  HocVienLichBuoiResponse,
} from "../types/hocVienLichGoi";

export const hocVienLichGoiApi = {
  getLich: async (params?: {
    fromDate?: string;
    toDate?: string;
  }): Promise<HocVienLichBuoiResponse[]> => {
    const res = await axiosClient.get<HocVienLichBuoiResponse[]>(
      "/api/hoc-vien/lich",
      { params },
    );
    return res.data;
  },

  getGoiCuaToi: async (): Promise<HocVienGoiTapResponse[]> => {
    const res = await axiosClient.get<HocVienGoiTapResponse[]>(
      "/api/hoc-vien/goi-cua-toi",
    );
    return res.data;
  },

  getLichSuDiemDanh: async (): Promise<HocVienDiemDanhItemResponse[]> => {
    const res = await axiosClient.get<HocVienDiemDanhItemResponse[]>(
      "/api/hoc-vien/diem-danh",
    );
    return res.data;
  },
};
