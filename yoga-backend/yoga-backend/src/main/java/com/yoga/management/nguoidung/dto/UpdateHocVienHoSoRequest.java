package com.yoga.management.nguoidung.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateHocVienHoSoRequest {

    @NotBlank(message = "Họ tên không được để trống")
    @Size(max = 100, message = "Họ tên tối đa 100 ký tự")
    private String hoTen;

    @Pattern(regexp = "^$|^[0-9+\\-\\s]{8,15}$", message = "Số điện thoại không hợp lệ")
    private String soDienThoai;

    @Size(max = 2000, message = "Tiền sử bệnh lý quá dài")
    private String tienSuBenhLy;

    @Size(max = 255, message = "Mục tiêu tập luyện tối đa 255 ký tự")
    private String mucTieuTapLuyen;

    @Size(max = 2000, message = "Ghi chú cho HLV quá dài")
    private String ghiChuChoHLV;

    @NotNull(message = "Vui lòng chọn trạng thái chia sẻ cho HLV")
    private Boolean dongYChiaSeHLV;
}