package com.yoga.management.letan.dto;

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
public class LeTanPhongTrongResponse {
    private Integer phongId;
    private String tenPhong;
    private Integer sucChua;
    private String viTri;
    private Boolean trangThai;
}