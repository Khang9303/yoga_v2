package com.yoga.management.letan.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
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
public class LeTanHocVienGoiItem {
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
    private LocalDate ngayHetHan;
    private String trangThaiThanhToan;
    private String trangThaiDangKy;
}