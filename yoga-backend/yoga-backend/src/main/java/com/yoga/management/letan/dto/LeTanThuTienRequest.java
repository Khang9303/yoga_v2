package com.yoga.management.letan.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class LeTanThuTienRequest {

    @NotNull(message = "Vui lòng chọn đơn đăng ký")
    private Integer dangKyId;

    @NotBlank(message = "Vui lòng chọn phương thức thanh toán")
    private String phuongThuc; // TIEN_MAT | CHUYEN_KHOAN

    @Size(max = 100, message = "Mã giao dịch tối đa 100 ký tự")
    private String maGiaoDich;

    @Size(max = 255, message = "Ghi chú tối đa 255 ký tự")
    private String ghiChu;
}