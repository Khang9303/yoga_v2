import axiosClient from "./axiosClient";
import type {
  CreateHocVienDanhGiaPayload,
  HocVienBuoiHocDanhGiaItem,
  HocVienDanhGiaItem,
  HocVienKhoaHocDanhGiaItem,
} from "../types/hocVienDanhGia";

export const hocVienDanhGiaApi = {
  getMyReviews: async (): Promise<HocVienDanhGiaItem[]> => {
    const res = await axiosClient.get<HocVienDanhGiaItem[]>(
      "/api/hoc-vien/danh-gia",
    );
    return res.data;
  },

  getEligibleSessions: async (): Promise<HocVienBuoiHocDanhGiaItem[]> => {
    const res = await axiosClient.get<HocVienBuoiHocDanhGiaItem[]>(
      "/api/hoc-vien/danh-gia/buoi-hoc-du-dieu-kien",
    );
    return res.data;
  },

  getEligibleCourses: async (): Promise<HocVienKhoaHocDanhGiaItem[]> => {
    const res = await axiosClient.get<HocVienKhoaHocDanhGiaItem[]>(
      "/api/hoc-vien/danh-gia/khoa-hoc-du-dieu-kien",
    );
    return res.data;
  },

  createReview: async (
    payload: CreateHocVienDanhGiaPayload,
  ): Promise<HocVienDanhGiaItem> => {
    const res = await axiosClient.post<HocVienDanhGiaItem>(
      "/api/hoc-vien/danh-gia",
      payload,
    );
    return res.data;
  },
};
