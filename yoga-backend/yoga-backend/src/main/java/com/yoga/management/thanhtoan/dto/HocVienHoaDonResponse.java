package com.yoga.management.thanhtoan.dto;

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
public class HocVienHoaDonResponse {
    private Integer thanhToanId;
    private Integer dangKyId;
    private Integer hoaDonId;
    private String maHoaDon;
    private String tenKhoaHoc;
    private String tenLop;
    private BigDecimal soTien;
    private String phuongThucThanhToan;
    private String maGiaoDich;
    private String noiDungChuyenKhoan;
    private String trangThaiThanhToan;
    private String trangThaiDangKy;
    private LocalDateTime ngayThanhToan;
    private LocalDateTime ngayLapHoaDon;
    private LocalDate ngayHetHanGoi;
    private String ghiChuHoaDon;
}