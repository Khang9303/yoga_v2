import { useQuery } from "@tanstack/react-query";
import { hocVienLichGoiApi } from "../api/hocVienLichGoiApi";

export const useHocVienLich = (fromDate?: string, toDate?: string) => {
  return useQuery({
    queryKey: ["hoc-vien-lich", fromDate ?? "", toDate ?? ""],
    queryFn: () =>
      hocVienLichGoiApi.getLich({
        fromDate: fromDate || undefined,
        toDate: toDate || undefined,
      }),
  });
};

export const useHocVienGoiTap = () => {
  return useQuery({
    queryKey: ["hoc-vien-goi-cua-toi"],
    queryFn: hocVienLichGoiApi.getGoiCuaToi,
  });
};

export const useHocVienDiemDanh = () => {
  return useQuery({
    queryKey: ["hoc-vien-diem-danh"],
    queryFn: hocVienLichGoiApi.getLichSuDiemDanh,
  });
};
