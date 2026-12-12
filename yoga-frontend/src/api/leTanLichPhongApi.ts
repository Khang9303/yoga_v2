import axiosClient from "./axiosClient";
import type {
  LeTanLichBuoiHocItem,
  LeTanLichQueryParams,
  LeTanPhongTrongItem,
  LeTanPhongTrongQueryParams,
} from "../types/leTanLichPhong";

export const fetchLeTanLich = async (
  params: LeTanLichQueryParams,
): Promise<LeTanLichBuoiHocItem[]> => {
  const res = await axiosClient.get("/api/le-tan/lich", { params });
  return Array.isArray(res.data) ? res.data : (res.data?.content ?? []);
};

export const fetchLeTanPhongTrong = async (
  params: LeTanPhongTrongQueryParams,
): Promise<LeTanPhongTrongItem[]> => {
  const res = await axiosClient.get("/api/le-tan/phong-trong", { params });
  return Array.isArray(res.data) ? res.data : (res.data?.content ?? []);
};
