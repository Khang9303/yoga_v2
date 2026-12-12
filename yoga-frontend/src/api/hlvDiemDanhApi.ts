import axiosClient from "./axiosClient";
import type {
  HlvDiemDanhPayload,
  HlvDiemDanhResult,
} from "../types/hlvLichDay";

export const createHlvAttendance = async (
  buoiHocId: number,
  payload: HlvDiemDanhPayload,
): Promise<HlvDiemDanhResult> => {
  const res = await axiosClient.post(
    `/api/hlv/buoi-hoc/${buoiHocId}/diem-danh`,
    payload,
  );
  return res.data;
};

export const updateHlvAttendance = async (
  buoiHocId: number,
  payload: HlvDiemDanhPayload,
): Promise<HlvDiemDanhResult> => {
  const res = await axiosClient.put(
    `/api/hlv/buoi-hoc/${buoiHocId}/diem-danh`,
    payload,
  );
  return res.data;
};
