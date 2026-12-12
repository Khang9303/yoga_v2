package com.yoga.management.hlv.dto;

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
public class HlvDiemDanhResponse {
    private Integer diemDanhId;
    private Integer buoiHocId;
    private Integer hocVienId;
    private Integer dangKyId;
    private String trangThai;
    private boolean truBuoi;
    private String ghiChu;
    private Integer soBuoiDaDung;
    private Integer soBuoiToiDa;
    private String trangThaiBuoiHoc;
    private LocalDateTime thoiGianDiemDanh;
}