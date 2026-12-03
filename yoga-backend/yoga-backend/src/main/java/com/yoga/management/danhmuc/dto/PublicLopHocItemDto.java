package com.yoga.management.danhmuc.dto;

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
public class PublicLopHocItemDto {
    private Integer lopHocId;
    private String tenLop;
    private LocalDate ngayBatDau;
    private String thuTrongTuan;
    private LocalTime gioBatDau;
    private LocalTime gioKetThuc;
    private String tenHlv;
    private String tenPhong;
    private Integer soHocVienToiDa;
    private Integer conLai;
}