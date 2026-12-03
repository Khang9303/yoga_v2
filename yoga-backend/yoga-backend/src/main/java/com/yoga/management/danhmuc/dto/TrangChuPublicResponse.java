package com.yoga.management.danhmuc.dto;

import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TrangChuPublicResponse {
    private long tongKhoaHoc;
    private long tongHuanLuyenVien;
    private long tongPhongTap;
    private List<?> khoaHocNoiBat;
    private List<HuanLuyenVienPublicResponse> huanLuyenVienTieuBieu;
    private List<PhongTapPublicResponse> phongTapNoiBat;
}