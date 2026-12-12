export interface LeTanDangKyLopRequest {
  hocVienId: number;
  lopHocId: number;
}

export interface LeTanDatLich1On1Request {
  hocVienId: number;
  hlvId: number;
  ngay: string; // YYYY-MM-DD
  gioBatDau: string; // HH:mm:ss
  doDaiPhut?: number;
  dangKyId?: number | null;
  khoaHocId?: number | null;
}

export interface PublicCourseDetailItem {
  khoaHocId?: number;
  id?: number;
  tenKhoaHoc: string;
  giaTien: number;
  loaiKhoaHoc: string;
  tongSoBuoi: number;
  lopDangMo?: Array<{
    lopHocId?: number;
    id?: number;
    tenLop: string;
    ngayBatDau: string;
    thuTrongTuan: string;
    gioBatDau: string;
    gioKetThuc: string;
    tenHlv?: string;
    conLai?: number;
  }>;
}
