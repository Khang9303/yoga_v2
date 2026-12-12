package com.yoga.management.thongke.dto;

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
public class DoanhThuKyItemResponse {
    private String mocThoiGian;
    private BigDecimal doanhThu;
    private BigDecimal doanhThuKyTruoc;
    private Long soGiaoDich;
}