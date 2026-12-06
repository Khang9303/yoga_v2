package com.yoga.management.dangky.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class DangKyLopRequest {

    @NotNull(message = "Vui lòng chọn lớp học")
    private Integer lopHocId;
}