package com.yoga.management.hocvien.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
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
public class DatLich1On1Response {
    private Integer datLichId;
    private Integer buoiHocId;
    private Integer dangKyId;
    private Integer hlvId;
    private String tenHlv;
    private Integer phongId;
    private String tenPhong;
    private LocalDate ngayHoc;
    private LocalTime gioBatDau;
    private LocalTime gioKetThuc;
    private String trangThaiDatLich;
    private String trangThaiDangKy;
    private LocalDateTime hanGiuCho;
    private BigDecimal soTienCanThanhToan;
    private String thongDiep;
}