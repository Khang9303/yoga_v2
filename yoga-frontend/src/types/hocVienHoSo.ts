export interface HocVienHoSoResponse {
  hocVienId: number;
  hoTen: string;
  email: string;
  soDienThoai: string | null;
  provider: string;
  tienSuBenhLy: string | null;
  mucTieuTapLuyen: string | null;
  ghiChuChoHLV: string | null;
  dongYChiaSeHLV: boolean;
  ngayCapNhat: string | null;
}

export interface UpdateHocVienHoSoRequest {
  hoTen: string;
  soDienThoai?: string | null;
  tienSuBenhLy?: string | null;
  mucTieuTapLuyen?: string | null;
  ghiChuChoHLV?: string | null;
  dongYChiaSeHLV: boolean;
}

export interface DoiMatKhauRequest {
  matKhauHienTai: string;
  matKhauMoi: string;
}
