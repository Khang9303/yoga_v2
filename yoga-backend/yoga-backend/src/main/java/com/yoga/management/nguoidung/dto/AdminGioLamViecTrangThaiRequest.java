package com.yoga.management.nguoidung.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AdminGioLamViecTrangThaiRequest {

    @NotNull(message = "Trạng thái không được để trống")
    private Boolean trangThai;
}