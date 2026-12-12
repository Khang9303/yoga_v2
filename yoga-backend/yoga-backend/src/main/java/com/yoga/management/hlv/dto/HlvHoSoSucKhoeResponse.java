package com.yoga.management.hlv.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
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
public class HlvHoSoSucKhoeResponse {
    private Integer hocVienId;
    private String hoTen;
    private String email;
    private String soDienThoai;
    private boolean duocChiaSe;
    private BigDecimal chieuCaoCm;
    private BigDecimal canNangKg;
    private String tinhTrangSucKhoe;
    private String chanThuongLuuY;
    private String mucTieuTapLuyen;
    private LocalDateTime ngayCapNhat;
    private String thongDiep;
}