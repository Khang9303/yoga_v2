package com.yoga.management.dangky.dto;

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
public class DangKyLopResponse {
    private Integer dangKyId;
    private Integer thanhToanId;
    private Integer khoaHocId;
    private String tenKhoaHoc;
    private Integer lopHocId;
    private String tenLop;
    private BigDecimal soTien;
    private Integer soBuoiToiDa;
    private Integer soBuoiDaDung;
    private LocalDateTime ngayDangKy;
    private LocalDateTime hanGiuCho;
    private LocalDate ngayHetHan;
    private String trangThaiThanhToan;
    private String trangThaiDangKy;
    private String noiDungChuyenKhoan;
    private String thongTinThanhToan;
}