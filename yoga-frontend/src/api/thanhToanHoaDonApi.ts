import axiosClient from "./axiosClient";
import type {
  HocVienHoaDonResponse,
  StaffThanhToanResponse,
  TuChoiThanhToanRequest,
  XacNhanThanhToanRequest,
} from "../types/thanhToanHoaDon";

export const thanhToanHoaDonApi = {
  getStaffDanhSach: async (params?: {
    trangThai?: string;
    keyword?: string;
  }): Promise<StaffThanhToanResponse[]> => {
    const res = await axiosClient.get<StaffThanhToanResponse[]>(
      "/api/staff/thanh-toan",
      { params },
    );
    return res.data;
  },

  xacNhanThanhToan: async (
    id: number,
    payload?: XacNhanThanhToanRequest,
  ): Promise<StaffThanhToanResponse> => {
    const res = await axiosClient.post<StaffThanhToanResponse>(
      `/api/staff/thanh-toan/${id}/xac-nhan`,
      payload ?? {},
    );
    return res.data;
  },

  tuChoiThanhToan: async (
    id: number,
    payload?: TuChoiThanhToanRequest,
  ): Promise<StaffThanhToanResponse> => {
    const res = await axiosClient.post<StaffThanhToanResponse>(
      `/api/staff/thanh-toan/${id}/tu-choi`,
      payload ?? {},
    );
    return res.data;
  },

  getHocVienHoaDon: async (): Promise<HocVienHoaDonResponse[]> => {
    const res = await axiosClient.get<HocVienHoaDonResponse[]>(
      "/api/hoc-vien/hoa-don",
    );
    return res.data;
  },
};
