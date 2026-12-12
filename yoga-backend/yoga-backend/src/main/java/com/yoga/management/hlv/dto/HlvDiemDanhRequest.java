package com.yoga.management.hlv.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class HlvDiemDanhRequest {

    @NotNull(message = "hocVienId không được để trống")
    private Integer hocVienId;

    @NotBlank(message = "trangThai không được để trống")
    private String trangThai; // CO_MAT | VANG_CO_PHEP | VANG_KHONG_PHEP

    @Size(max = 255, message = "ghiChu tối đa 255 ký tự")
    private String ghiChu;

    private String trangThaiBuoiHoc; // Tùy chọn: DANG_HOAT_DONG | HOAN_THANH
}