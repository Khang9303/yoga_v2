export interface LeTanThuTienRequest {
  dangKyId: number;
  phuongThuc: "TIEN_MAT" | "CHUYEN_KHOAN";
  maGiaoDich?: string;
  ghiChu?: string;
}

export interface LeTanThuTienResponse {
  thanhToanId: number;
  dangKyId: number;
  hocVienId: number | null;
  tenHocVien: string;
  tenKhoaHoc: string;
  tenLop: string;
  soTien: number;
  phuongThucThanhToan: string;
  maGiaoDich: string | null;
  trangThaiThanhToan: string;
  trangThaiDangKy: string;
  ngayHetHan: string | null;
  ngayThanhToan: string | null;
  ngayXacNhan: string | null;
  maHoaDon: string | null;
  thongDiep: string;
}
