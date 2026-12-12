package com.yoga.management.letan.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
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
public class LeTanThuTienResponse {
    private Integer thanhToanId;
    private Integer dangKyId;
    private Integer hocVienId;
    private String tenHocVien;
    private String tenKhoaHoc;
    private String tenLop;
    private BigDecimal soTien;
    private String phuongThucThanhToan;
    private String maGiaoDich;
    private String trangThaiThanhToan;
    private String trangThaiDangKy;
    private LocalDate ngayHetHan;
    private LocalDateTime ngayThanhToan;
    private LocalDateTime ngayXacNhan;
    private String maHoaDon;
    private String thongDiep;
}