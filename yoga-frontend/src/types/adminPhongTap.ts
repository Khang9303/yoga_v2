export interface AdminPhongTap {
  phongId: number;
  tenPhong: string;
  sucChua: number;
  moTa: string | null;
  trangThai: boolean;
  soBuoiHocSapToi: number;
  canhBao: string | null;
}

export interface AdminPhongTapFormValues {
  tenPhong: string;
  sucChua: number;
  moTa?: string;
  trangThai: boolean;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  number: number;
  size: number;
}
