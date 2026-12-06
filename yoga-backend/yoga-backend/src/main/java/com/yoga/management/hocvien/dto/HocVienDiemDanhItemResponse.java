package com.yoga.management.hocvien.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HocVienDiemDanhItemResponse {
    private Integer diemDanhId;
    private Integer buoiHocId;
    private LocalDate ngayHoc;
    private LocalTime gioBatDau;
    private LocalTime gioKetThuc;
    private String tenKhoaHoc;
    private String tenLop;
    private String tenHlv;
    private String trangThaiDiemDanh;
    private LocalDateTime thoiGianDiemDanh;
    private String ghiChu;
}