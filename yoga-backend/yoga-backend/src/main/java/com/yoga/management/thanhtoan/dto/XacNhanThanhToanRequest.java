package com.yoga.management.thanhtoan.dto;

import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class XacNhanThanhToanRequest {

    @Size(max = 100, message = "Mã giao dịch tối đa 100 ký tự")
    private String maGiaoDich;

    @Size(max = 255, message = "Ghi chú tối đa 255 ký tự")
    private String ghiChuHoaDon;
}