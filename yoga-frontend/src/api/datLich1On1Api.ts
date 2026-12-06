import axiosClient from "./axiosClient";
import type {
  DatLich1On1Request,
  DatLich1On1Response,
  DoiLich1On1Request,
  HlvOptionItem,
  KhoaHoc1On1Item,
  KhungGioRanhResponse,
} from "../types/datLich1On1";

export const fetchPublicHlvList = async (): Promise<HlvOptionItem[]> => {
  const res = await axiosClient.get("/api/public/hlv");
  return Array.isArray(res.data) ? res.data : (res.data?.content ?? []);
};

export const fetch1On1Courses = async (): Promise<KhoaHoc1On1Item[]> => {
  const res = await axiosClient.get("/api/public/khoa-hoc", {
    params: { loai: "1ON1", page: 0, size: 50 },
  });
  return Array.isArray(res.data) ? res.data : (res.data?.content ?? []);
};

export const fetchKhungGioRanh = async (
  hlvId: number,
  ngay: string,
  doDaiPhut = 60,
): Promise<KhungGioRanhResponse[]> => {
  const res = await axiosClient.get(`/api/public/hlv/${hlvId}/khung-gio-ranh`, {
    params: { ngay, doDaiPhut },
  });
  return res.data;
};

export const createDatLich1On1 = async (
  payload: DatLich1On1Request,
): Promise<DatLich1On1Response> => {
  const res = await axiosClient.post("/api/hoc-vien/dat-lich-1on1", payload);
  return res.data;
};

export const cancelDatLich1On1 = async (
  datLichId: number,
): Promise<DatLich1On1Response> => {
  const res = await axiosClient.post(`/api/hoc-vien/dat-lich/${datLichId}/huy`);
  return res.data;
};

export const rescheduleDatLich1On1 = async (
  datLichId: number,
  payload: DoiLich1On1Request,
): Promise<DatLich1On1Response> => {
  const res = await axiosClient.post(
    `/api/hoc-vien/dat-lich/${datLichId}/doi-lich`,
    payload,
  );
  return res.data;
};
