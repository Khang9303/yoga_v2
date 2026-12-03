export interface HlvPublicSummary {
  hlvId: number;
  hoTen: string;
  chuyenMon: string | null;
  soNamKinhNghiem: number;
  tieuSu: string | null;
}

export interface LopPhuTrachPublic {
  lopHocId: number;
  khoaHocId: number;
  tenKhoaHoc: string;
  tenLop: string;
  tenPhong: string;
  ngayBatDau: string;
  thuTrongTuan: string;
  gioBatDau: string;
  gioKetThuc: string;
  trangThai: "MO_DANG_KY" | "DANG_DIEN_RA" | "KET_THUC" | "HUY";
}

export interface HlvPublicDetail extends HlvPublicSummary {
  lopDangPhuTrach: LopPhuTrachPublic[];
}
