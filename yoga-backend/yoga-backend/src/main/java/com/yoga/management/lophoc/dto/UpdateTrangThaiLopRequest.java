package com.yoga.management.lophoc.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class UpdateTrangThaiLopRequest {

    @NotBlank(message = "Trạng thái không được để trống")
    @Pattern(
            regexp = "^(MO_DANG_KY|DANG_DIEN_RA|KET_THUC|HUY)$",
            message = "Trạng thái lớp không hợp lệ")
    private String trangThai;
}