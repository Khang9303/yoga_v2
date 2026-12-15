package com.yoga.management.thongbao.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class GuiThongBaoEmailRequest {

    @NotNull(message = "Vui lòng chọn người nhận")
    private Integer nguoiNhanId;

    private Integer buoiHocId;

    @NotBlank(message = "Email nhận không được để trống")
    @Email(message = "Email nhận không hợp lệ")
    @Size(max = 100, message = "Email nhận tối đa 100 ký tự")
    private String emailNhan;

    @NotBlank(message = "Tiêu đề không được để trống")
    @Size(max = 255, message = "Tiêu đề tối đa 255 ký tự")
    private String tieuDe;

    @NotBlank(message = "Nội dung không được để trống")
    private String noiDung;

    @NotBlank(message = "Loại thông báo không được để trống")
    @Size(max = 50, message = "Loại thông báo tối đa 50 ký tự")
    private String loaiThongBao;
}
