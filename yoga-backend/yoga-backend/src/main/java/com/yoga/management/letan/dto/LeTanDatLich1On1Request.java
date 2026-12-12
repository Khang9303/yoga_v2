package com.yoga.management.letan.dto;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.time.LocalTime;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class LeTanDatLich1On1Request {

    @NotNull(message = "Vui lòng chọn học viên")
    private Integer hocVienId;

    @NotNull(message = "Vui lòng chọn huấn luyện viên")
    private Integer hlvId;

    @NotNull(message = "Vui lòng chọn ngày tập")
    private LocalDate ngay;

    @NotNull(message = "Vui lòng chọn giờ bắt đầu")
    private LocalTime gioBatDau;

    private Integer doDaiPhut = 60;

    private Integer dangKyId;

    private Integer khoaHocId;
}