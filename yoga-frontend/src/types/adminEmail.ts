export type TrangThaiEmail = "CHO_GUI" | "DA_GUI" | "THAT_BAI";

export interface ThongBaoEmailItem {
  thongBaoId: number;
  nguoiNhanId: number | null;
  tenNguoiNhan: string;
  buoiHocId: number | null;
  emailNhan: string;
  tieuDe: string;
  noiDung: string;
  loaiThongBao: string;
  trangThai: TrangThaiEmail | string;
  soLanThu: number;
  loiGui: string | null;
  ngayTao: string;
  thoiGianGui: string | null;
}

export interface PageResponse<T> {
  content: T[];
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export interface GuiThongBaoEmailPayload {
  nguoiNhanId: number;
  buoiHocId?: number | null;
  emailNhan: string;
  tieuDe: string;
  noiDung: string;
  loaiThongBao: string;
}
