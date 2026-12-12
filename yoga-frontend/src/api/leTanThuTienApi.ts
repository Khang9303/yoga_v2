import axiosClient from "./axiosClient";
import type {
  LeTanThuTienRequest,
  LeTanThuTienResponse,
} from "../types/leTanThuTien";

export const createLeTanThuTien = async (
  payload: LeTanThuTienRequest,
): Promise<LeTanThuTienResponse> => {
  const res = await axiosClient.post("/api/le-tan/thanh-toan", payload);
  return res.data;
};
