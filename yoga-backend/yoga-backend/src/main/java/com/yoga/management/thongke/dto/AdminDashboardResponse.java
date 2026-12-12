package com.yoga.management.thongke.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminDashboardResponse {
    private LocalDate tuNgay;
    private LocalDate denNgay;

    private BigDecimal tongDoanhThu;
    private long soHoaDon;

    private long soHoiVienMoi;
    private long tongHoiVienHoatDong;
    private long soDangKyThanhCong;

    private long tongBuoiHocTrongKy;
    private double tyLeLapDayTrungBinhPhanTram;

    private List<DoanhThuNgayItem> doanhThuTheoNgay;
    private List<TyLeLapDayPhongItem> lapDayTheoPhong;
}