package com.yoga.management.thanhtoan.dto;

import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class TuChoiThanhToanRequest {

    @Size(max = 255, message = "Lý do tối đa 255 ký tự")
    private String lyDo;
}