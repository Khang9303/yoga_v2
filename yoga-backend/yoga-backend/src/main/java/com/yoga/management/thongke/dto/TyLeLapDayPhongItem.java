package com.yoga.management.thongke.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TyLeLapDayPhongItem {
    private Integer phongId;
    private String tenPhong;
    private Integer sucChua;
    private long soBuoiHoc;
    private long tongChoThucTe;
    private long tongSucChuaToiDa;
    private double tyLeLapDayPhanTram;
}