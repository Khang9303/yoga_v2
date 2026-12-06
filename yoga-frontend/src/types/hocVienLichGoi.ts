export interface HocVienLichBuoiResponse {
  datLichId: number;
  buoiHocId: number;
  dangKyId: number | null;
  ngayHoc: string;
  gioBatDau: string;
  gioKetThuc: string;
  loaiBuoi: string;
  trangThaiBuoi: string;
  trangThaiDatLich: string;
  tenKhoaHoc: string;
  tenLop: string;
  tenHlv: string;
  tenPhong: string;
}

export interface HocVienGoiTapResponse {
  dangKyId: number;
  khoaHocId: number;
  tenKhoaHoc: string;
  loaiKhoaHoc: string;
  lopHocId: number | null;
  tenLop: string;
  giaTien: number;
  soBuoiToiDa: number;
  soBuoiDaDung: number;
  soBuoiConLai: number;
  ngayDangKy: string;
  ngayHetHan: string | null;
  trangThaiThanhToan: string;
  trangThaiDangKy: string;
}

export interface HocVienDiemDanhItemResponse {
  diemDanhId: number;
  buoiHocId: number;
  ngayHoc: string;
  gioBatDau: string;
  gioKetThuc: string;
  tenKhoaHoc: string;
  tenLop: string;
  tenHlv: string;
  trangThaiDiemDanh: string;
  thoiGianDiemDanh: string;
  ghiChu: string | null;
}
