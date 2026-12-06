export interface DangKyLopRequest {
  lopHocId: number;
}

export interface DangKyLopResponse {
  dangKyId: number;
  thanhToanId: number | null;
  khoaHocId: number;
  tenKhoaHoc: string;
  lopHocId: number | null;
  tenLop: string | null;
  soTien: number;
  soBuoiToiDa: number;
  soBuoiDaDung: number;
  ngayDangKy: string;
  hanGiuCho: string | null;
  ngayHetHan: string | null;
  trangThaiThanhToan: string;
  trangThaiDangKy: string;
  noiDungChuyenKhoan: string;
  thongTinThanhToan: string;
}
