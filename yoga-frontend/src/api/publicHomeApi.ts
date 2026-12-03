import axiosClient from "./axiosClient";
import type { HlvPublicSummary } from "../types/hlv";
import type { PhongTapPublic } from "../types/phongTap";

export interface KhoaHocNoiBatItem {
  khoaHocId: number;
  tenKhoaHoc: string;
  moTa: string | null;
  giaTien: number;
  loaiKhoaHoc: "NHOM" | "1ON1";
  tongSoBuoi: number;
  thoiHanNgay: number | null;
}

export interface HomeOverviewData {
  khoaHocNoiBat: KhoaHocNoiBatItem[];
  hlvTieuBieu: HlvPublicSummary[];
  phongTapSanSang: PhongTapPublic[];
}

interface PageResponse<T> {
  content?: T[];
}

export const publicHomeApi = {
  getOverview: async (): Promise<HomeOverviewData> => {
    const [khoaHocRes, hlvRes, phongTapRes] = await Promise.all([
      axiosClient.get<KhoaHocNoiBatItem[] | PageResponse<KhoaHocNoiBatItem>>(
        "/api/public/khoa-hoc",
        { params: { page: 0, size: 6 } },
      ),
      axiosClient.get<HlvPublicSummary[]>("/api/public/hlv"),
      axiosClient.get<PhongTapPublic[]>("/api/public/phong-tap"),
    ]);

    const rawKhoaHoc = khoaHocRes.data;
    const khoaHocList = Array.isArray(rawKhoaHoc)
      ? rawKhoaHoc
      : (rawKhoaHoc.content ?? []);

    return {
      khoaHocNoiBat: khoaHocList.slice(0, 3),
      hlvTieuBieu: hlvRes.data.slice(0, 3),
      phongTapSanSang: phongTapRes.data,
    };
  },
};
