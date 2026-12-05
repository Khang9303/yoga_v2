export type LoaiKhoaHoc = "NHOM" | "1ON1";

export interface AdminKhoaHoc {
  khoaHocId: number;
  tenKhoaHoc: string;
  moTa: string | null;
  giaTien: number;
  loaiKhoaHoc: LoaiKhoaHoc;
  tongSoBuoi: number;
  thoiHanNgay: number | null;
  trangThai: boolean;
}

export interface AdminKhoaHocFormValues {
  tenKhoaHoc: string;
  moTa?: string;
  giaTien: number;
  loaiKhoaHoc: LoaiKhoaHoc;
  tongSoBuoi: number;
  thoiHanNgay?: number | null;
  trangThai: boolean;
}
