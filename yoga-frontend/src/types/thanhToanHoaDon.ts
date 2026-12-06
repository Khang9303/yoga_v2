export interface StaffThanhToanResponse {
  thanhToanId: number;
  dangKyId: number;
  hocVienId: number;
  tenHocVien: string;
  emailHocVien: string;
  soDienThoai: string | null;
  tenKhoaHoc: string;
  tenLop: string | null;
  soTien: number;
  phuongThucThanhToan: string;
  maGiaoDich: string | null;
  noiDungChuyenKhoan: string;
  trangThai: string;
  trangThaiDangKy: string;
  hanGiuCho: string | null;
  ngayThanhToan: string;
  tenNguoiXacNhan: string | null;
  ngayXacNhan: string | null;
  maHoaDon: string | null;
}

export interface XacNhanThanhToanRequest {
  maGiaoDich?: string;
  ghiChuHoaDon?: string;
}

export interface TuChoiThanhToanRequest {
  lyDo?: string;
}

export interface HocVienHoaDonResponse {
  thanhToanId: number;
  dangKyId: number;
  hoaDonId: number | null;
  maHoaDon: string | null;
  tenKhoaHoc: string;
  tenLop: string | null;
  soTien: number;
  phuongThucThanhToan: string;
  maGiaoDich: string | null;
  noiDungChuyenKhoan: string;
  trangThaiThanhToan: string;
  trangThaiDangKy: string;
  ngayThanhToan: string;
  ngayLapHoaDon: string | null;
  ngayHetHanGoi: string | null;
  ghiChuHoaDon: string | null;
}
