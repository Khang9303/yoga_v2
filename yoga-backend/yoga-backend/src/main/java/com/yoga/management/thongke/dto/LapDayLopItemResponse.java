package com.yoga.management.thongke.dto;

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
public class LapDayLopItemResponse {
    private Integer lopHocId;
    private String tenLop;
    private String tenKhoaHoc;
    private String trangThai;
    private Long daDangKy;
    private Integer soHocVienToiDa;
    private Double tyLeLapDayPhanTram;
    private Boolean duoiNguong50;
}