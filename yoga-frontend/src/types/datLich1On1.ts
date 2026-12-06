export interface KhungGioRanhResponse {
  gioBatDau: string;
  gioKetThuc: string;
  doDaiPhut: number;
}

export interface DatLich1On1Request {
  hlvId: number;
  ngay: string; // YYYY-MM-DD
  gioBatDau: string; // HH:mm:ss hoặc HH:mm
  doDaiPhut?: number;
  dangKyId?: number | null;
  khoaHocId?: number | null;
}

export interface DoiLich1On1Request {
  hlvId: number;
  ngay: string; // YYYY-MM-DD
  gioBatDau: string; // HH:mm:ss hoặc HH:mm
  doDaiPhut?: number;
}

export interface DatLich1On1Response {
  datLichId: number;
  buoiHocId: number;
  dangKyId: number;
  hlvId: number;
  tenHlv: string;
  phongId: number;
  tenPhong: string;
  ngayHoc: string;
  gioBatDau: string;
  gioKetThuc: string;
  trangThaiDatLich: string;
  trangThaiDangKy: string;
  hanGiuCho: string | null;
  soTienCanThanhToan: number;
  thongDiep: string;
}

export interface HlvOptionItem {
  hlvId?: number;
  id?: number;
  hoTen?: string;
  tenHlv?: string;
  chuyenMon?: string | null;
  soNamKinhNghiem?: number | null;
}

export interface KhoaHoc1On1Item {
  khoaHocId?: number;
  id?: number;
  tenKhoaHoc: string;
  giaTien: number;
  loaiKhoaHoc: string;
  tongSoBuoi: number;
  thoiHanNgay: number | null;
}
