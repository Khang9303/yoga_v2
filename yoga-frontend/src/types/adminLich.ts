export type LoaiLichType = "NHOM" | "1ON1";

export type TrangThaiBuoiHocType =
  | "SAP_TOI"
  | "DANG_HOAT_DONG"
  | "HOAN_THANH"
  | "HUY";

export interface LichBuoiHocItem {
  buoiHocId: number;
  soBuoi?: number;
  tenBuoiHoc: string;
  ngayHoc: string;
  gioBatDau: string;
  gioKetThuc: string;
  phongId: number;
  tenPhong: string;
  hlvId: number;
  tenHlv: string;
  loaiLich: LoaiLichType;
  trangThai: TrangThaiBuoiHocType | string;
}

export interface AdminLichFilterParams {
  tuNgay?: string;
  denNgay?: string;
  khoaHocId?: number;
  hlvId?: number;
  phongId?: number;
}

export interface AdminDieuChinhBuoiHocPayload {
  hlvId?: number;
  phongId?: number;
  ngayHoc?: string; // YYYY-MM-DD
  gioBatDau?: string; // HH:mm:ss hoặc HH:mm
  gioKetThuc?: string; // HH:mm:ss hoặc HH:mm
  trangThai?: TrangThaiBuoiHocType | string;
  ghiChu?: string;
}

export interface AdminDieuChinhBuoiHocResponse {
  buoiHoc: LichBuoiHocItem;
  soDatLichDaHuy: number;
  soBuoiDaHoan: number;
  soThongBaoDaTao: number;
  thongDiep: string;
}
