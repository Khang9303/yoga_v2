package com.yoga.management.danhmuc.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PublicPhongTapDto {
    private Integer phongId;
    private String tenPhong;
    private Integer sucChua;
    private String moTa;
}