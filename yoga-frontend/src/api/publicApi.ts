import axiosClient from "./axiosClient";
import type { PageResponse } from "../types/api";
import type { KhoaHocSearchParams, PublicKhoaHoc } from "../types/danhmuc";

export const publicApi = {
  getKhoaHoc: async (
    params: KhoaHocSearchParams,
  ): Promise<PageResponse<PublicKhoaHoc>> => {
    const response = await axiosClient.get<PageResponse<PublicKhoaHoc>>(
      "/api/public/khoa-hoc",
      {
        params,
      },
    );
    return response.data;
  },
};
