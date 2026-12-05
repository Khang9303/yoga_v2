package com.yoga.management.lophoc.dto;

import java.time.LocalDate;
import java.time.LocalTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BuoiHocResponse {
    private Integer buoiHocId;
    private Integer soBuoi;
    private String tenBuoiHoc;
    private LocalDate ngayHoc;
    private LocalTime gioBatDau;
    private LocalTime gioKetThuc;
    private Integer phongId;
    private String tenPhong;
    private Integer hlvId;
    private String tenHlv;
    private String loaiLich;
    private String trangThai;
}