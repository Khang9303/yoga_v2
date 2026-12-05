package com.yoga.management.nguoidung.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class AdminCreateNhanSuRequest {

    @NotBlank(message = "Vai trò không được để trống")
    @Pattern(
            regexp = "ROLE_HLV|ROLE_LE_TAN",
            message = "Chỉ được tạo tài khoản nhân sự với vai trò ROLE_HLV hoặc ROLE_LE_TAN"
    )
    private String vaiTro;

    @NotBlank(message = "Họ tên không được để trống")
    @Size(max = 100, message = "Họ tên tối đa 100 ký tự")
    private String hoTen;

    @NotBlank(message = "Email không được để trống")
    @Email(message = "Email không đúng định dạng")
    @Size(max = 100, message = "Email tối đa 100 ký tự")
    private String email;

    @Size(max = 15, message = "Số điện thoại tối đa 15 ký tự")
    private String soDienThoai;

    @NotBlank(message = "Mật khẩu tạm không được để trống")
    @Size(min = 8, max = 100, message = "Mật khẩu tạm phải có tối thiểu 8 ký tự")
    private String matKhauTam;

    // Dành riêng cho ROLE_HLV
    @Size(max = 255, message = "Chuyên môn tối đa 255 ký tự")
    private String chuyenMon;

    @Min(value = 0, message = "Số năm kinh nghiệm phải lớn hơn hoặc bằng 0")
    private Integer soNamKinhNghiem;

    private String tieuSu;
}