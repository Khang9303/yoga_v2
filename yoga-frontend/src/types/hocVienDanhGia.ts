export interface HocVienDanhGiaItem {
  danhGiaId: number;
  buoiHocId: number | null;
  tenBuoiHoc: string | null;
  ngayHoc: string | null;
  tenHlv: string | null;
  khoaHocId: number | null;
  tenKhoaHoc: string | null;
  soSao: number;
  nhanXet: string | null;
  ngayDanhGia: string | null;
}

export interface HocVienBuoiHocDanhGiaItem {
  diemDanhId: number;
  buoiHocId: number;
  tenBuoiHoc: string;
  ngayHoc: string;
  gioBatDau?: string | null;
  gioKetThuc?: string | null;
  loaiLich?: string | null; // "NHOM" | "1ON1"
  khoaHocId?: number | null;
  tenKhoaHoc?: string | null;
  tenLop?: string | null;
  tenPhong?: string | null;
  hlvId?: number | null;
  tenHlv?: string | null;
}

export interface HocVienKhoaHocDanhGiaItem {
  khoaHocId: number;
  tenKhoaHoc: string;
  capDo?: string | null;
  hinhThuc?: string | null;
  soBuoiCoMat: number;
}

export interface CreateHocVienDanhGiaPayload {
  buoiHocId?: number;
  khoaHocId?: number;
  soSao: number;
  nhanXet?: string;
}
