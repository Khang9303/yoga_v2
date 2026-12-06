import { useQuery } from "@tanstack/react-query";
import { adminLichApi } from "../api/adminLichApi";
import type { AdminLichFilterParams } from "../types/adminLich";

export const useAdminLich = (params: AdminLichFilterParams) => {
  return useQuery({
    queryKey: ["admin-lich-buoi-hoc", params],
    queryFn: () => adminLichApi.getLichAdmin(params),
  });
};
