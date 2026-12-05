export interface AdminGioLamViec {
  ranhId: number;
  hlvId: number;
  tenHlv: string;
  thu: number; // 2..8
  gioBatDau: string; // HH:mm:ss hoặc HH:mm
  gioKetThuc: string; // HH:mm:ss hoặc HH:mm
  trangThai: boolean;
}

export interface AdminGioLamViecFormValues {
  thu: number;
  gioBatDau: string; // HH:mm
  gioKetThuc: string; // HH:mm
  trangThai: boolean;
}
