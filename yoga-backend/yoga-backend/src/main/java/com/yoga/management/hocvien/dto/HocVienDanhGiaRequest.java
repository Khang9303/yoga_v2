package com.yoga.management.hocvien.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class HocVienDanhGiaRequest {

    private Integer buoiHocId;

    private Integer khoaHocId;

    @NotNull(message = "soSao không được để trống")
    @Min(value = 1, message = "Số sao tối thiểu là 1")
    @Max(value = 5, message = "Số sao tối đa là 5")
    private Integer soSao;

    @Size(max = 2000, message = "Nhận xét tối đa 2000 ký tự")
    private String nhanXet;
}