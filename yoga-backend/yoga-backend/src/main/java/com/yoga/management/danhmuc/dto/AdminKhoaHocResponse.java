package com.yoga.management.danhmuc.dto;

import java.math.BigDecimal;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminKhoaHocResponse {
    private Integer khoaHocId;
    private String tenKhoaHoc;
    private String moTa;
    private BigDecimal giaTien;
    private String loaiKhoaHoc;
    private Integer tongSoBuoi;
    private Integer thoiHanNgay;
    private Boolean trangThai;
}