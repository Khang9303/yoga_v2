export interface AdminDashboardFilterParams {
  tuNgay?: string;
  denNgay?: string;
}

export interface DoanhThuNgayItem {
  ngay: string;
  doanhThu: number;
  soHoaDon: number;
}

export interface TyLeLapDayPhongItem {
  phongId: number;
  tenPhong: string;
  sucChua: number;
  soBuoiHoc: number;
  tongChoThucTe: number;
  tongSucChuaToiDa: number;
  tyLeLapDayPhanTram: number;
}

export interface AdminDashboardResponse {
  tuNgay: string;
  denNgay: string;
  tongDoanhThu: number;
  soHoaDon: number;
  soHoiVienMoi: number;
  tongHoiVienHoatDong: number;
  soDangKyThanhCong: number;
  tongBuoiHocTrongKy: number;
  tyLeLapDayTrungBinhPhanTram: number;
  doanhThuTheoNgay: DoanhThuNgayItem[];
  lapDayTheoPhong: TyLeLapDayPhongItem[];
}
