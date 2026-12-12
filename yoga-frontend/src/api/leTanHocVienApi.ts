import axiosClient from "./axiosClient";
import type {
  LeTanHocVienResponse,
  LeTanTaoHocVienRequest,
  LeTanTaoHocVienResponse,
} from "../types/leTanHocVien";

export const fetchLeTanHocVien = async (
  keyword = "",
): Promise<LeTanHocVienResponse[]> => {
  const res = await axiosClient.get("/api/le-tan/hoc-vien", {
    params: { keyword },
  });
  return Array.isArray(res.data) ? res.data : (res.data?.content ?? []);
};

export const createLeTanHocVien = async (
  payload: LeTanTaoHocVienRequest,
): Promise<LeTanTaoHocVienResponse> => {
  const res = await axiosClient.post("/api/le-tan/hoc-vien", payload);
  return res.data;
};
