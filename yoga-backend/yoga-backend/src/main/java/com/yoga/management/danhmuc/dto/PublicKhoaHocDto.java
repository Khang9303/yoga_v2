package com.yoga.management.danhmuc.dto;

import java.math.BigDecimal;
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
public class PublicKhoaHocDto {
    private Integer khoaHocId;
    private String tenKhoaHoc;
    private String moTa;
    private BigDecimal giaTien;
    private String loaiKhoaHoc;
    private Integer tongSoBuoi;
    private Integer thoiHanNgay;
}