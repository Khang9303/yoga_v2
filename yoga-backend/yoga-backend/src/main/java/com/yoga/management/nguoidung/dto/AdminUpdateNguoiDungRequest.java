package com.yoga.management.nguoidung.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class AdminUpdateNguoiDungRequest {

    @NotBlank(message = "Họ tên không được để trống")
    @Size(max = 100, message = "Họ tên tối đa 100 ký tự")
    private String hoTen;

    @Size(max = 15, message = "Số điện thoại tối đa 15 ký tự")
    private String soDienThoai;

    @NotNull(message = "Trạng thái không được để trống")
    private Boolean trangThai;

    // Dùng khi người dùng có vai trò ROLE_HLV
    @Size(max = 255, message = "Chuyên môn tối đa 255 ký tự")
    private String chuyenMon;

    @Min(value = 0, message = "Số năm kinh nghiệm phải lớn hơn hoặc bằng 0")
    private Integer soNamKinhNghiem;

    private String tieuSu;
}