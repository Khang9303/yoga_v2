package com.yoga.management.hlv.dto;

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
public class HlvDanhGiaTongQuanResponse {
    private Integer hlvId;
    private Double diemTrungBinh;
    private Long tongSoDanhGia;
    private List<HlvDanhGiaItemResponse> danhSach;
}