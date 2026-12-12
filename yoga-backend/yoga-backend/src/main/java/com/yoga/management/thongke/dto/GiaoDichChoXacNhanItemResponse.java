package com.yoga.management.thongke.dto;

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
public class GiaoDichChoXacNhanItemResponse {
    private Integer thanhToanId;
    private Integer dangKyId;
    private String tenHocVien;
    private String emailHocVien;
    private String tenKhoaHoc;
    private String tenLop;
    private BigDecimal soTien;
    private String phuongThucThanhToan;
    private String maGiaoDich;
    private LocalDateTime ngayThanhToan;
}