package com.yoga.management.hocvien.dto;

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
public class HocVienLichBuoiResponse {
    private Integer datLichId;
    private Integer buoiHocId;
    private Integer dangKyId;
    private LocalDate ngayHoc;
    private LocalTime gioBatDau;
    private LocalTime gioKetThuc;
    private String loaiBuoi;
    private String trangThaiBuoi;
    private String trangThaiDatLich;
    private String tenKhoaHoc;
    private String tenLop;
    private String tenHlv;
    private String tenPhong;
}