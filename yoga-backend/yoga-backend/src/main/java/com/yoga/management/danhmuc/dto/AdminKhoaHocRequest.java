package com.yoga.management.danhmuc.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import lombok.Data;

@Data
public class AdminKhoaHocRequest {

    @NotBlank(message = "Tên khóa học không được để trống")
    @Size(max = 150, message = "Tên khóa học tối đa 150 ký tự")
    private String tenKhoaHoc;

    private String moTa;

    @NotNull(message = "Giá tiền không được để trống")
    @DecimalMin(value = "0.0", inclusive = true, message = "Giá tiền phải lớn hơn hoặc bằng 0")
    private BigDecimal giaTien;

    @NotBlank(message = "Loại khóa học không được để trống")
    @Pattern(regexp = "NHOM|1ON1", message = "Loại khóa học chỉ chấp nhận NHOM hoặc 1ON1")
    private String loaiKhoaHoc;

    @NotNull(message = "Tổng số buổi không được để trống")
    @Min(value = 1, message = "Tổng số buổi phải lớn hơn 0")
    private Integer tongSoBuoi;

    @Min(value = 1, message = "Thời hạn ngày phải lớn hơn 0 (hoặc để trống nếu không giới hạn)")
    private Integer thoiHanNgay;

    private Boolean trangThai = true;
}