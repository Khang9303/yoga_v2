import { useQuery } from "@tanstack/react-query";
import { fetchLeTanLich, fetchLeTanPhongTrong } from "../api/leTanLichPhongApi";
import type {
  LeTanLichQueryParams,
  LeTanPhongTrongQueryParams,
} from "../types/leTanLichPhong";

export const useLeTanLich = (params: LeTanLichQueryParams) =>
  useQuery({
    queryKey: ["le-tan-lich", params],
    queryFn: () => fetchLeTanLich(params),
  });

export const useLeTanPhongTrong = (params: LeTanPhongTrongQueryParams | null) =>
  useQuery({
    queryKey: ["le-tan-phong-trong", params],
    queryFn: () => fetchLeTanPhongTrong(params!),
    enabled: Boolean(
      params && params.ngay && params.gioBatDau && params.gioKetThuc,
    ),
  });
