package com.yoga.management.hlv.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HlvDanhGiaItemResponse {
    private Integer danhGiaId;
    private String loaiDanhGia; // KHOA_HOC | BUOI_HOC
    private Integer buoiHocId;
    private String tenBuoiHoc;
    private String ngayHoc;
    private String gioBatDau;
    private String gioKetThuc;
    private String loaiLich; // NHOM | 1ON1 | KHOA_HOC
    private String tenLop;
    private String tenPhong;

    // Thông tin khóa học / gói & từng buổi điểm danh CO_MAT (không gộp chung khung giờ)
    private Integer khoaHocId;
    private String tenKhoaHoc;
    private String loaiKhoaHoc; // NHOM | 1ON1
    private Integer tongSoBuoi;
    private BigDecimal giaTien;
    private Integer dangKyId;
    private String chiTietCacBuoiHoc; // VD: 2026-12-07 (08:00-09:00), 2026-12-09 (14:00-15:00)
    private Integer soBuoiDaThamGia;

    // Thông tin học viên & đánh giá
    private Integer hocVienId;
    private String tenHocVien;
    private String emailHocVien;
    private String soDienThoaiHocVien;
    private Integer soSao;
    private String nhanXet;
    private LocalDateTime ngayDanhGia;
}