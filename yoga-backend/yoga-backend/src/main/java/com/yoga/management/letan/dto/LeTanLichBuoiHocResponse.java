package com.yoga.management.letan.dto;

import java.time.LocalDate;
import java.time.LocalTime;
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
public class LeTanLichBuoiHocResponse {
    private Integer buoiHocId;
    private String tenBuoiHoc;
    private LocalDate ngayHoc;
    private LocalTime gioBatDau;
    private LocalTime gioKetThuc;
    private String loaiLich; // NHOM | 1ON1
    private String trangThai; // SAP_TOI | DANG_DIEN_RA | HOAN_THANH | HUY
    private Integer lopHocId;
    private String tenLop;
    private Integer hlvId;
    private String tenHlv;
    private Integer phongId;
    private String tenPhong;
    private Integer sucChuaPhong;
    private Long soHocVienDaDat;
}