package com.yoga.management.lophoc.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import lombok.Data;

@Data
public class AdminCreateLopHocRequest {

    @NotNull(message = "Khóa học không được để trống")
    private Integer khoaHocId;

    @NotNull(message = "Huấn luyện viên không được để trống")
    private Integer hlvId;

    @NotNull(message = "Phòng tập không được để trống")
    private Integer phongId;

    @NotBlank(message = "Tên lớp không được để trống")
    @Size(max = 150, message = "Tên lớp tối đa 150 ký tự")
    private String tenLop;

    @NotNull(message = "Ngày bắt đầu không được để trống")
    private LocalDate ngayBatDau;

    @NotEmpty(message = "Thứ trong tuần phải có ít nhất 1 ngày")
    private List<@NotNull Integer> thuTrongTuan;

    @NotNull(message = "Giờ bắt đầu không được để trống")
    private LocalTime gioBatDau;

    @NotNull(message = "Giờ kết thúc không được để trống")
    private LocalTime gioKetThuc;

    @NotNull(message = "Sĩ số tối đa không được để trống")
    @Min(value = 1, message = "Sĩ số tối đa phải lớn hơn hoặc bằng 1")
    private Integer soHocVienToiDa;

    @Pattern(regexp = "^(DUNG|BO_QUA)$", message = "xuLyXungDot chỉ nhận DUNG hoặc BO_QUA")
    private String xuLyXungDot = "DUNG";
}