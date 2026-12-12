import axiosClient from "./axiosClient";
import type { HlvDanhGiaTongQuan } from "../types/hlvDanhGia";

export const fetchHlvDanhGia = async (
  soSao?: number,
): Promise<HlvDanhGiaTongQuan> => {
  const res = await axiosClient.get("/api/hlv/me/danh-gia", {
    params: soSao ? { soSao } : undefined,
  });
  return res.data;
};
