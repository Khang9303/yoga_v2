package com.yoga.management.letan.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class LeTanDangKyLopRequest {

    @NotNull(message = "Vui lòng chọn học viên")
    private Integer hocVienId;

    @NotNull(message = "Vui lòng chọn lớp học")
    private Integer lopHocId;
}