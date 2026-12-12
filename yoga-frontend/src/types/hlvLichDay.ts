export interface HlvLichDayHocVienItem {
  datLichId: number;
  hocVienId: number | null;
  hoTen: string | null;
  email: string | null;
  soDienThoai: string | null;
  trangThaiDatLich: string;
  diemDanhId?: number | null;
  trangThaiDiemDanh?:
    | "CO_MAT"
    | "VANG_CO_PHEP"
    | "VANG_KHONG_PHEP"
    | string
    | null;
  truBuoi?: boolean | null;
  ghiChuDiemDanh?: string | null;
}

export interface HlvLichDayItem {
  buoiHocId: number;
  tenBuoiHoc: string;
  ngayHoc: string;
  gioBatDau: string;
  gioKetThuc: string;
  loaiLich: "NHOM" | "1ON1" | string;
  trangThai: string;
  lopHocId: number | null;
  tenLop: string | null;
  phongId: number | null;
  tenPhong: string | null;
  sucChuaPhong: number | null;
  soHocVienDaDat: number;
  danhSachHocVien: HlvLichDayHocVienItem[];
}

export interface HlvLichDayQueryParams {
  from?: string;
  to?: string;
  loaiLich?: string;
  trangThai?: string;
}

export interface HlvDiemDanhPayload {
  hocVienId: number;
  trangThai: "CO_MAT" | "VANG_CO_PHEP" | "VANG_KHONG_PHEP";
  ghiChu?: string;
  trangThaiBuoiHoc?: "SAP_TOI" | "DANG_HOAT_DONG" | "HOAN_THANH";
}

export interface HlvDiemDanhResult {
  diemDanhId: number;
  buoiHocId: number;
  hocVienId: number;
  dangKyId: number;
  trangThai: string;
  truBuoi: boolean;
  ghiChu: string | null;
  soBuoiDaDung: number;
  soBuoiToiDa: number;
  trangThaiBuoiHoc: string;
  thoiGianDiemDanh: string;
}
