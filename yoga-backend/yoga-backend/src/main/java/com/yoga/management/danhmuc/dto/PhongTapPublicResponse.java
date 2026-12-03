package com.yoga.management.danhmuc.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PhongTapPublicResponse {
    private Integer phongTapId;
    private String tenPhong;
    private Integer sucChua;
    private String viTri;
    private String moTa;
    private String trangThai;
}