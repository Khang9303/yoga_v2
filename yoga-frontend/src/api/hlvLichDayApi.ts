import axiosClient from "./axiosClient";
import type {
  HlvLichDayItem,
  HlvLichDayQueryParams,
} from "../types/hlvLichDay";

export const fetchHlvLichDay = async (
  params: HlvLichDayQueryParams,
): Promise<HlvLichDayItem[]> => {
  const res = await axiosClient.get("/api/hlv/lich-day", { params });
  return Array.isArray(res.data) ? res.data : (res.data?.content ?? []);
};
