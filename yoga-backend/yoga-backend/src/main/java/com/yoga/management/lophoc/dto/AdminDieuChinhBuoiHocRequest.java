package com.yoga.management.lophoc.dto;

import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.time.LocalTime;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class AdminDieuChinhBuoiHocRequest {

    private Integer hlvId;

    private Integer phongId;

    private LocalDate ngayHoc;

    private LocalTime gioBatDau;

    private LocalTime gioKetThuc;

    /**
     * Trạng thái đích: SAP_TOI, DANG_HOAT_DONG, HOAN_THANH, HUY (mặc định giữ nguyên nếu null).
     */
    private String trangThai;

    @Size(max = 255, message = "Ghi chú / lý do tối đa 255 ký tự")
    private String ghiChu;
}