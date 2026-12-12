export interface LeTanLichBuoiHocItem {
  buoiHocId: number;
  tenBuoiHoc: string;
  ngayHoc: string;
  gioBatDau: string;
  gioKetThuc: string;
  loaiLich: "NHOM" | "1ON1" | string;
  trangThai: string;
  lopHocId: number | null;
  tenLop: string | null;
  hlvId: number | null;
  tenHlv: string | null;
  phongId: number | null;
  tenPhong: string | null;
  sucChuaPhong: number | null;
  soHocVienDaDat: number;
}

export interface LeTanPhongTrongItem {
  phongId: number;
  tenPhong: string;
  sucChua: number;
  viTri: string | null;
  trangThai: boolean;
}

export interface LeTanLichQueryParams {
  from?: string;
  to?: string;
  loaiLich?: string;
  hlvId?: number;
  phongId?: number;
}

export interface LeTanPhongTrongQueryParams {
  ngay: string;
  gioBatDau: string;
  gioKetThuc: string;
  soNguoi?: number;
}
