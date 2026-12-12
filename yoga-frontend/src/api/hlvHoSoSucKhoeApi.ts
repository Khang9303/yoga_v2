import axiosClient from "./axiosClient";
import type { HlvHoSoSucKhoeResponse } from "../types/hlvHoSoSucKhoe";

export const fetchSharedHealthProfiles = async (): Promise<
  HlvHoSoSucKhoeResponse[]
> => {
  const res = await axiosClient.get("/api/hlv/ho-so-suc-khoe");
  return Array.isArray(res.data) ? res.data : (res.data?.content ?? []);
};

export const fetchStudentHealthProfileForHlv = async (
  hocVienId: number,
): Promise<HlvHoSoSucKhoeResponse> => {
  const res = await axiosClient.get(
    `/api/hlv/hoc-vien/${hocVienId}/ho-so-suc-khoe`,
  );
  return res.data;
};
