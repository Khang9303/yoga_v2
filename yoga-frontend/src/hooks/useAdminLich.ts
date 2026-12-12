import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { adminLichApi } from "../api/adminLichApi";
import type {
  AdminDieuChinhBuoiHocPayload,
  AdminLichFilterParams,
} from "../types/adminLich";

export const useAdminLich = (params: AdminLichFilterParams) => {
  return useQuery({
    queryKey: ["admin-lich-buoi-hoc", params],
    queryFn: () => adminLichApi.getLichAdmin(params),
  });
};

export const useDieuChinhBuoiHoc = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      buoiHocId,
      payload,
    }: {
      buoiHocId: number;
      payload: AdminDieuChinhBuoiHocPayload;
    }) => adminLichApi.dieuChinhBuoiHoc(buoiHocId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-lich-buoi-hoc"] });
    },
  });
};
