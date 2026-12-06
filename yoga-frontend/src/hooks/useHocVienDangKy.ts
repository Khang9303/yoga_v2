import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { hocVienDangKyApi } from "../api/hocVienDangKyApi";
import type { DangKyLopRequest } from "../types/hocVienDangKy";

const DANG_KY_KEY = ["hoc-vien-dang-ky"];

export const useDanhSachDangKy = () => {
  return useQuery({
    queryKey: DANG_KY_KEY,
    queryFn: hocVienDangKyApi.getDanhSachDangKy,
  });
};

export const useChiTietDangKy = (id: number | undefined) => {
  return useQuery({
    queryKey: [...DANG_KY_KEY, id],
    queryFn: () => hocVienDangKyApi.getChiTietDangKy(id as number),
    enabled: typeof id === "number" && !Number.isNaN(id),
  });
};

export const useDangKyLop = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: DangKyLopRequest) =>
      hocVienDangKyApi.dangKyLop(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: DANG_KY_KEY });
    },
  });
};

export const useHuyDangKy = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => hocVienDangKyApi.huyDangKy(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: DANG_KY_KEY });
    },
  });
};
