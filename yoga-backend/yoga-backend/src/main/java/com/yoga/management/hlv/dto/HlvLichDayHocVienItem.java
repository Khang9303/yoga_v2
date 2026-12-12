package com.yoga.management.hlv.dto;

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
public class HlvLichDayHocVienItem {
    private Integer datLichId;
    private Integer hocVienId;
    private String hoTen;
    private String email;
    private String soDienThoai;
    private String trangThaiDatLich;
    private Integer diemDanhId;
    private String trangThaiDiemDanh; // CO_MAT | VANG_CO_PHEP | VANG_KHONG_PHEP | null
    private Boolean truBuoi;
    private String ghiChuDiemDanh;
}