package com.yoga.management.nguoidung.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.time.LocalTime;
import lombok.Data;

@Data
public class AdminGioLamViecRequest {

    @NotNull(message = "Thứ trong tuần không được để trống")
    @Min(value = 2, message = "Thứ trong tuần phải từ 2 (Thứ 2) đến 8 (Chủ nhật)")
    @Max(value = 8, message = "Thứ trong tuần phải từ 2 (Thứ 2) đến 8 (Chủ nhật)")
    private Integer thu;

    @NotNull(message = "Giờ bắt đầu không được để trống")
    private LocalTime gioBatDau;

    @NotNull(message = "Giờ kết thúc không được để trống")
    private LocalTime gioKetThuc;

    private Boolean trangThai = true;
}