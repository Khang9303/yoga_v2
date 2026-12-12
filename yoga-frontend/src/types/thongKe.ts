export type KyThongKePreset =
  | "TODAY"
  | "THIS_WEEK"
  | "THIS_MONTH"
  | "THIS_QUARTER"
  | "THIS_YEAR"
  | "CUSTOM";

export type NhomBieuDo = "ngay" | "thang" | "quy";

export interface TongQuanThongKeResponse {
  tuNgay: string;
  denNgay: string;
  kyTruocTuNgay: string;
  kyTruocDenNgay: string;
  doanhThuKy: number;
  doanhThuKyTruoc: number;
  doanhThuTangTruongPhanTram: number;
  hoiVienMoi: number;
  hoiVienMoiKyTruoc: number;
  hoiVienMoiTangTruongPhanTram: number;
  dangKyMoi: number;
  dangKyMoiKyTruoc: number;
  dangKyMoiTangTruongPhanTram: number;
  giaoDichChoXacNhan: number;
  tongDangKyHieuLucLop: number;
  tongSucChuaLop: number;
  tyLeLapDayLopPhanTram: number;
}

export interface DoanhThuKyItemResponse {
  mocThoiGian: string;
  doanhThu: number;
  doanhThuKyTruoc: number;
  soGiaoDich: number;
}

export interface HoiVienMoiKyItemResponse {
  mocThoiGian: string;
  soHoiVienMoi: number;
  soHoiVienMoiKyTruoc: number;
}

export interface LapDayLopItemResponse {
  lopHocId: number;
  tenLop: string;
  tenKhoaHoc: string;
  trangThai: string;
  daDangKy: number;
  soHocVienToiDa: number;
  tyLeLapDayPhanTram: number;
  duoiNguong50: boolean;
}

export interface GiaoDichChoXacNhanItemResponse {
  thanhToanId: number;
  dangKyId: number | null;
  tenHocVien: string;
  emailHocVien: string;
  tenKhoaHoc: string;
  tenLop: string;
  soTien: number;
  phuongThucThanhToan: string;
  maGiaoDich: string | null;
  ngayThanhToan: string;
}

export interface PhuongThucThanhToanItem {
  phuongThucThanhToan: string;
  soGiaoDich: number;
  tongTien: number;
}

export interface DoanhThuKhoaHocItem {
  khoaHocId: number;
  tenKhoaHoc: string;
  soLuotDangKy: number;
  doanhThu: number;
}

export interface LopNoiBatItem {
  lopHocId: number;
  tenLop: string;
  tenKhoaHoc: string;
  trangThai: string;
  soHocVienHieuLuc: number;
  soHocVienToiDa: number;
}

export interface EmailLoiItem {
  thongBaoId: number;
  emailNhan: string;
  loaiThongBao: string;
  tieuDe: string;
  loiGui: string | null;
  ngayTao: string;
}

export interface VanHanhThongKeResponse {
  tuNgay: string;
  denNgay: string;
  tongBuoiHoc: number;
  soBuoiHuy: number;
  tyLeHuyBuoiPhanTram: number;
  soEmailThatBai: number;
  danhSachEmailThatBai: EmailLoiItem[];
  theoPhuongThucThanhToan: PhuongThucThanhToanItem[];
  theoKhoaHoc: DoanhThuKhoaHocItem[];
  lopNoiBat: LopNoiBatItem[];
}
