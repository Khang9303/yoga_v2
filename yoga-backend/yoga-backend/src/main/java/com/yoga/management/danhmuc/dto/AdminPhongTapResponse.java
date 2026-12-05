package com.yoga.management.danhmuc.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminPhongTapResponse {
    private Integer phongId;
    private String tenPhong;
    private Integer sucChua;
    private String moTa;
    private Boolean trangThai;
    private long soBuoiHocSapToi;
    private String canhBao;
}