export type LoaiKhoaHoc = "NHOM" | "1ON1";

export interface PublicKhoaHoc {
  khoaHocId: number;
  tenKhoaHoc: string;
  moTa: string | null;
  giaTien: number;
  loaiKhoaHoc: LoaiKhoaHoc;
  tongSoBuoi: number;
  thoiHanNgay: number | null;
}

export interface KhoaHocSearchParams {
  keyword?: string;
  loai?: string;
  page?: number;
  size?: number;
}
