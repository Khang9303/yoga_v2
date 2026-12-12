import { useQuery } from "@tanstack/react-query";
import { adminDashboardApi } from "../api/adminDashboardApi";
import type { AdminDashboardFilterParams } from "../types/adminDashboard";

export const useAdminDashboard = (params: AdminDashboardFilterParams) => {
  return useQuery({
    queryKey: ["admin-dashboard", params],
    queryFn: () => adminDashboardApi.getDashboard(params),
  });
};
