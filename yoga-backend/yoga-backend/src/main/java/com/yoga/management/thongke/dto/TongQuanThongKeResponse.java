package com.yoga.management.thongke.dto;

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
public class TongQuanThongKeResponse {
    private LocalDate tuNgay;
    private LocalDate denNgay;
    private LocalDate kyTruocTuNgay;
    private LocalDate kyTruocDenNgay;

    // 1. Doanh thu kỳ
    private BigDecimal doanhThuKy;
    private BigDecimal doanhThuKyTruoc;
    private Double doanhThuTangTruongPhanTram;

    // 2. Hội viên mới
    private Long hoiVienMoi;
    private Long hoiVienMoiKyTruoc;
    private Double hoiVienMoiTangTruongPhanTram;

    // 3. Đăng ký mới
    private Long dangKyMoi;
    private Long dangKyMoiKyTruoc;
    private Double dangKyMoiTangTruongPhanTram;

    // 4. Giao dịch chờ xác nhận (hiện tại)
    private Long giaoDichChoXacNhan;

    // 5. Tỷ lệ lấp đầy lớp (MO_DANG_KY hoặc DANG_DIEN_RA)
    private Long tongDangKyHieuLucLop;
    private Long tongSucChuaLop;
    private Double tyLeLapDayLopPhanTram;
}