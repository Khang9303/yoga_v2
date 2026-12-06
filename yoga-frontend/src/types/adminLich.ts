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
  hlvId?: number;
  phongId?: number;
}
