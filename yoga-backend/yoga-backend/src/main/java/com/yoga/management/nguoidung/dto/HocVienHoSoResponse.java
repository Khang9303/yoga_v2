package com.yoga.management.nguoidung.dto;

import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HocVienHoSoResponse {
    private Integer hocVienId;
    private String hoTen;
    private String email;
    private String soDienThoai;
    private String provider;
    private String tienSuBenhLy;
    private String mucTieuTapLuyen;
    private String ghiChuChoHLV;
    private Boolean dongYChiaSeHLV;
    private LocalDateTime ngayCapNhat;
}
