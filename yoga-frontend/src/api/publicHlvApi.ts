import axiosClient from "./axiosClient";
import type { HlvPublicDetail, HlvPublicSummary } from "../types/hlv";

export const publicHlvApi = {
  getAll: async (): Promise<HlvPublicSummary[]> => {
    const response =
      await axiosClient.get<HlvPublicSummary[]>("/api/public/hlv");
    return response.data;
  },

  getById: async (id: number): Promise<HlvPublicDetail> => {
    const response = await axiosClient.get<HlvPublicDetail>(
      `/api/public/hlv/${id}`,
    );
    return response.data;
  },
};
