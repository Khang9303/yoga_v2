package com.yoga.management.hocvien.dto;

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
public class HocVienBuoiHocDanhGiaItemResponse {
    private Integer diemDanhId;
    private Integer buoiHocId;
    private String tenBuoiHoc;
    private String ngayHoc;
    private String gioBatDau;
    private String gioKetThuc;
    private String loaiLich; // NHOM | 1ON1
    private Integer khoaHocId;
    private String tenKhoaHoc;
    private String tenLop;
    private String tenPhong;
    private Integer hlvId;
    private String tenHlv;
}