import axiosClient from "./axiosClient";
import type {
  AdminDashboardFilterParams,
  AdminDashboardResponse,
} from "../types/adminDashboard";

export const adminDashboardApi = {
  getDashboard: async (
    params: AdminDashboardFilterParams,
  ): Promise<AdminDashboardResponse> => {
    const res = await axiosClient.get<AdminDashboardResponse>(
      "/api/admin/dashboard",
      { params },
    );
    return res.data;
  },
};
