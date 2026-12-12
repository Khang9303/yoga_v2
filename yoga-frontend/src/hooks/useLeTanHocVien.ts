import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createLeTanHocVien, fetchLeTanHocVien } from "../api/leTanHocVienApi";
import type { LeTanTaoHocVienRequest } from "../types/leTanHocVien";

export const useLeTanHocVien = (keyword: string) =>
  useQuery({
    queryKey: ["le-tan-hoc-vien", keyword],
    queryFn: () => fetchLeTanHocVien(keyword),
  });

export const useCreateLeTanHocVien = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: LeTanTaoHocVienRequest) =>
      createLeTanHocVien(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["le-tan-hoc-vien"] });
    },
  });
};
