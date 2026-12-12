import axiosClient from "./axiosClient";
import type {
  DoanhThuKyItemResponse,
  GiaoDichChoXacNhanItemResponse,
  HoiVienMoiKyItemResponse,
  LapDayLopItemResponse,
  NhomBieuDo,
  TongQuanThongKeResponse,
  VanHanhThongKeResponse,
} from "../types/thongKe";

export interface ThongKeRangeParams {
  tuNgay?: string;
  denNgay?: string;
}

export interface ThongKeGroupParams extends ThongKeRangeParams {
  nhom: NhomBieuDo;
}

export const adminThongKeApi = {
  getTongQuan: async (
    params: ThongKeRangeParams,
  ): Promise<TongQuanThongKeResponse> => {
    const res = await axiosClient.get<TongQuanThongKeResponse>(
      "/api/admin/thong-ke/tong-quan",
      { params },
    );
    return res.data;
  },

  getDoanhThu: async (
    params: ThongKeGroupParams,
  ): Promise<DoanhThuKyItemResponse[]> => {
    const res = await axiosClient.get<DoanhThuKyItemResponse[]>(
      "/api/admin/thong-ke/doanh-thu",
      { params },
    );
    return res.data;
  },

  getHoiVienMoi: async (
    params: ThongKeGroupParams,
  ): Promise<HoiVienMoiKyItemResponse[]> => {
    const res = await axiosClient.get<HoiVienMoiKyItemResponse[]>(
      "/api/admin/thong-ke/hoi-vien-moi",
      { params },
    );
    return res.data;
  },

  getLapDayLop: async (): Promise<LapDayLopItemResponse[]> => {
    const res = await axiosClient.get<LapDayLopItemResponse[]>(
      "/api/admin/thong-ke/lap-day-lop",
    );
    return res.data;
  },

  getGiaoDichChoXacNhan: async (
    limit = 5,
  ): Promise<GiaoDichChoXacNhanItemResponse[]> => {
    const res = await axiosClient.get<GiaoDichChoXacNhanItemResponse[]>(
      "/api/admin/thong-ke/giao-dich-cho-xac-nhan",
      { params: { limit } },
    );
    return res.data;
  },

  getVanHanh: async (
    params: ThongKeRangeParams,
  ): Promise<VanHanhThongKeResponse> => {
    const res = await axiosClient.get<VanHanhThongKeResponse>(
      "/api/admin/thong-ke/van-hanh",
      { params },
    );
    return res.data;
  },
};
