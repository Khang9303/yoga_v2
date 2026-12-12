import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createLeTanThuTien } from "../api/leTanThuTienApi";
import type { LeTanThuTienRequest } from "../types/leTanThuTien";

export const useCreateLeTanThuTien = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: LeTanThuTienRequest) => createLeTanThuTien(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["le-tan-hoc-vien"] });
      queryClient.invalidateQueries({ queryKey: ["thanh-toan"] });
      queryClient.invalidateQueries({ queryKey: ["staff-thanh-toan"] });
    },
  });
};
