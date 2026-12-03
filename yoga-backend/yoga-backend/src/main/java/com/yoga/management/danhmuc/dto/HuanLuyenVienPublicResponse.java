package com.yoga.management.danhmuc.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HuanLuyenVienPublicResponse {
    private Integer hlvId;
    private String hoTen;
    private String email;
    private String soDienThoai;
    private String chuyenMon;
    private Integer soNamKinhNghiem;
    private String chungChi;
    private String moTa;
    private String anhDaiDien;
}