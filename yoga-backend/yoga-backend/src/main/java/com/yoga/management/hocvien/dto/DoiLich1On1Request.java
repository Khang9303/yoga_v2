package com.yoga.management.hocvien.dto;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.time.LocalTime;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class DoiLich1On1Request {

    @NotNull(message = "Vui lòng chọn huấn luyện viên")
    private Integer hlvId;

    @NotNull(message = "Vui lòng chọn ngày tập mới")
    private LocalDate ngay;

    @NotNull(message = "Vui lòng chọn giờ bắt đầu mới")
    private LocalTime gioBatDau;

    private Integer doDaiPhut = 60;
}