export type TrangThaiLopHoc =
  | "MO_DANG_KY"
  | "DANG_DIEN_RA"
  | "KET_THUC"
  | "HUY";

export type XuLyXungDotMode = "DUNG" | "BO_QUA";

export interface XungDotLichItem {
  ngay: string;
  lyDo: string;
}

export interface BuoiHocItem {
  buoiHocId: number;
  soBuoi: number;
  tenBuoiHoc: string;
  ngayHoc: string;
  gioBatDau: string;
  gioKetThuc: string;
  phongId: number;
  tenPhong: string;
  hlvId: number;
  tenHlv: string;
  loaiLich: string;
  trangThai: string;
}

export interface LopHocItem {
  lopHocId: number;
  khoaHocId: number;
  tenKhoaHoc: string;
  hlvId: number;
  tenHlv: string;
  phongId: number;
  tenPhong: string;
  tenLop: string;
  ngayBatDau: string;
  thuTrongTuan: string;
  gioBatDau: string;
  gioKetThuc: string;
  tongSoBuoi: number;
  soHocVienToiDa: number;
  trangThai: TrangThaiLopHoc;
  soBuoiDaSinh: number;
  xungDot?: XungDotLichItem[];
  buoiHocs: BuoiHocItem[];
}

export interface AdminCreateLopHocFormValues {
  khoaHocId: number;
  hlvId: number;
  phongId: number;
  tenLop: string;
  ngayBatDau: string;
  thuTrongTuan: number[];
  gioBatDau: string;
  gioKetThuc: string;
  soHocVienToiDa: number;
  xuLyXungDot: XuLyXungDotMode;
}

export interface AdminUpdateLopHocFormValues {
  hlvId: number;
  phongId: number;
  tenLop: string;
  thuTrongTuan: number[];
  gioBatDau: string;
  gioKetThuc: string;
  soHocVienToiDa: number;
  xuLyXungDot: XuLyXungDotMode;
}

export interface AdminUpdateLopHocFormValues {
  hlvId: number;
  phongId: number;
  tenLop: string;
  ngayBatDau: string;
  thuTrongTuan: number[];
  gioBatDau: string;
  gioKetThuc: string;
  soHocVienToiDa: number;
  xuLyXungDot: XuLyXungDotMode;
}
