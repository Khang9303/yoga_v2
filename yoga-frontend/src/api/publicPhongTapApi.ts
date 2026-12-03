import axiosClient from "./axiosClient";
import type { PhongTapPublic } from "../types/phongTap";

export const publicPhongTapApi = {
  getAll: async (): Promise<PhongTapPublic[]> => {
    const response = await axiosClient.get<PhongTapPublic[]>(
      "/api/public/phong-tap",
    );
    return response.data;
  },
};
