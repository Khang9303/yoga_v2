import { useQuery } from "@tanstack/react-query";
import { fetchHlvDanhGia } from "../api/hlvDanhGiaApi";

export const useHlvDanhGia = (soSao?: number) =>
  useQuery({
    queryKey: ["hlv-danh-gia", soSao],
    queryFn: () => fetchHlvDanhGia(soSao),
  });
