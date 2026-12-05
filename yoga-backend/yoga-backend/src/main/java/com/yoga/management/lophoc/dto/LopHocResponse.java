package com.yoga.management.lophoc.dto;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LopHocResponse {
    private Integer lopHocId;
    private Integer khoaHocId;
    private String tenKhoaHoc;
    private Integer hlvId;
    private String tenHlv;
    private Integer phongId;
    private String tenPhong;
    private String tenLop;
    private LocalDate ngayBatDau;
    private String thuTrongTuan;
    private LocalTime gioBatDau;
    private LocalTime gioKetThuc;
    private Integer tongSoBuoi;
    private Integer soHocVienToiDa;
    private String trangThai;
    private int soBuoiDaSinh;
    private List<XungDotLichItem> xungDot;
    private List<BuoiHocResponse> buoiHocs;
}