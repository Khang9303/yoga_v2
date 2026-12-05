package com.yoga.management.nguoidung.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AdminKhoaTaiKhoanRequest {

    @NotNull(message = "Trạng thái hoạt động không được để trống")
    private Boolean trangThai;
}