package com.yoga.management.lophoc.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class AdminDieuChinhBuoiHocResponse {

    private BuoiHocResponse buoiHoc;

    private int soDatLichDaHuy;

    private int soBuoiDaHoan;

    private int soThongBaoDaTao;

    private String thongDiep;
}