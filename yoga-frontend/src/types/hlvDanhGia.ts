export interface HlvDanhGiaItem {
  danhGiaId: number;
  loaiDanhGia?: string;
  buoiHocId: number | null;
  tenBuoiHoc: string | null;
  ngayHoc: string | null;
  gioBatDau?: string | null;
  gioKetThuc?: string | null;
  loaiLich: string | null;
  tenLop?: string | null;
  tenPhong?: string | null;

  khoaHocId?: number | null;
  tenKhoaHoc?: string | null;
  loaiKhoaHoc?: string | null;
  tongSoBuoi?: number | null;
  giaTien?: number | null;
  dangKyId?: number | null;
  chiTietCacBuoiHoc?: string | null;
  soBuoiDaThamGia?: number | null;

  hocVienId: number | null;
  tenHocVien: string | null;
  emailHocVien?: string | null;
  soDienThoaiHocVien?: string | null;
  soSao: number;
  nhanXet: string | null;
  ngayDanhGia: string | null;
}

export interface HlvDanhGiaTongQuan {
  hlvId: number;
  diemTrungBinh: number;
  tongSoDanhGia: number;
  danhSach: HlvDanhGiaItem[];
}
