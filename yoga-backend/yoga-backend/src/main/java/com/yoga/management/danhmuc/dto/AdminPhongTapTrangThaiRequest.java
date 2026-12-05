package com.yoga.management.danhmuc.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AdminPhongTapTrangThaiRequest {

    @NotNull(message = "Trạng thái không được để trống")
    private Boolean trangThai;
}