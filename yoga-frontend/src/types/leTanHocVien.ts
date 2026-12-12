export interface LeTanHocVienGoiItem {
  dangKyId: number;
  khoaHocId: number | null;
  tenKhoaHoc: string;
  loaiKhoaHoc: string | null;
  lopHocId: number | null;
  tenLop: string;
  giaTien: number;
  soBuoiToiDa: number;
  soBuoiDaDung: number;
  soBuoiConLai: number;
  ngayHetHan: string | null;
  trangThaiThanhToan: string;
  trangThaiDangKy: string;
}

export interface LeTanHocVienResponse {
  hocVienId: number;
  hoTen: string;
  email: string;
  soDienThoai: string | null;
  trangThai: boolean;
  ngayTao: string | null;
  tongBuoiConLai: number;
  danhSachGoi: LeTanHocVienGoiItem[];
}

export interface LeTanTaoHocVienRequest {
  hoTen: string;
  email: string;
  soDienThoai?: string;
  matKhauTam?: string;
}

export interface LeTanTaoHocVienResponse {
  hocVienId: number;
  hoTen: string;
  email: string;
  soDienThoai: string | null;
  vaiTro: string;
  trangThai: boolean;
  ngayTao: string | null;
  matKhauTam: string;
  thongDiep: string;
}
