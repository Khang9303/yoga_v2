package com.yoga.management.danhmuc.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class AdminPhongTapRequest {

    @NotBlank(message = "Tên phòng tập không được để trống")
    @Size(max = 100, message = "Tên phòng tập tối đa 100 ký tự")
    private String tenPhong;

    @NotNull(message = "Sức chứa không được để trống")
    @Min(value = 1, message = "Sức chứa phải lớn hơn 0")
    private Integer sucChua;

    @Size(max = 255, message = "Mô tả tối đa 255 ký tự")
    private String moTa;

    private Boolean trangThai = true;
}