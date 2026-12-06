import axiosClient from "./axiosClient";
import type {
  AdminLichFilterParams,
  LichBuoiHocItem,
} from "../types/adminLich";

export const adminLichApi = {
  getLichAdmin: async (
    params: AdminLichFilterParams,
  ): Promise<LichBuoiHocItem[]> => {
    const res = await axiosClient.get<LichBuoiHocItem[]>(
      "/api/admin/buoi-hoc",
      {
        params,
      },
    );
    return res.data;
  },
};
