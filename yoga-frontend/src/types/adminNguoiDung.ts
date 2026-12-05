export type VaiTroCode =
  | "ROLE_ADMIN"
  | "ROLE_LE_TAN"
  | "ROLE_HLV"
  | "ROLE_HOC_VIEN";

export type NhanSuRoleInput = "ROLE_HLV" | "ROLE_LE_TAN";

export interface AdminNguoiDung {
  nguoiDungId: number;
  hoTen: string;
  email: string;
  soDienThoai: string | null;
  vaiTro: VaiTroCode;
  trangThai: boolean;
  ngayTao: string;
  hlvId: number | null;
  chuyenMon: string | null;
  soNamKinhNghiem: number | null;
  tieuSu: string | null;
}

export interface AdminCreateNhanSuFormValues {
  vaiTro: NhanSuRoleInput;
  hoTen: string;
  email: string;
  soDienThoai?: string;
  matKhauTam: string;
  chuyenMon?: string;
  soNamKinhNghiem?: number;
  tieuSu?: string;
}

export interface AdminUpdateNguoiDungFormValues {
  hoTen: string;
  soDienThoai?: string;
  trangThai: boolean;
  chuyenMon?: string;
  soNamKinhNghiem?: number;
  tieuSu?: string;
}

export interface AdminResetMatKhauFormValues {
  matKhauMoi: string;
  xacNhanMatKhau: string;
}
