package com.yoga.management.danhmuc.dto;

import java.math.BigDecimal;
import java.util.List;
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
public class PublicKhoaHocDetailDto {
    private Integer khoaHocId;
    private String tenKhoaHoc;
    private String moTa;
    private BigDecimal giaTien;
    private String loaiKhoaHoc;
    private Integer tongSoBuoi;
    private Integer thoiHanNgay;
    private List<PublicLopHocItemDto> lopDangMo;
}