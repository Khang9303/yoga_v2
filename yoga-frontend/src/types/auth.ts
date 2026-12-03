export type VaiTroCode =
  | "ROLE_ADMIN"
  | "ROLE_LE_TAN"
  | "ROLE_HLV"
  | "ROLE_HOC_VIEN";

export interface RegisterRequest {
  hoTen: string;
  email: string;
  soDienThoai?: string;
  matKhau: string;
}

export interface RegisterResponse {
  id: number;
  hoTen: string;
  email: string;
  soDienThoai: string | null;
  vaiTro: string;
  message: string;
}

export interface LoginRequest {
  email: string;
  matKhau: string;
}

export interface UserInfo {
  id: number;
  hoTen: string;
  email: string;
  vaiTro: VaiTroCode;
  hlvId?: number | null;
}

export interface AuthResponse {
  accessToken: string;
  user: UserInfo;
}

export interface MeResponse {
  id: number;
  hoTen: string;
  email: string;
  soDienThoai: string | null;
  vaiTro: VaiTroCode;
  emailDaXacThuc: boolean;
  trangThai: boolean;
  ngayTao: string;
  hlvId: number | null;
}
