package com.yoga.management.hocvien.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HocVienGoiTapResponse {
    private Integer dangKyId;
    private Integer khoaHocId;
    private String tenKhoaHoc;
    private String loaiKhoaHoc;
    private Integer lopHocId;
    private String tenLop;
    private BigDecimal giaTien;
    private Integer soBuoiToiDa;
    private Integer soBuoiDaDung;
    private Integer soBuoiConLai;
    private LocalDateTime ngayDangKy;
    private LocalDate ngayHetHan;
    private String trangThaiThanhToan;
    private String trangThaiDangKy;
}