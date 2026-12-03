package com.yoga.management.nguoidung.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LopPhuTrachPublicDTO {
    private Integer lopHocId;
    private Integer khoaHocId;
    private String tenKhoaHoc;
    private String tenLop;
    private String tenPhong;
    private String ngayBatDau;   // yyyy-MM-dd
    private String thuTrongTuan; // vd "2,4,6"
    private String gioBatDau;    // HH:mm
    private String gioKetThuc;   // HH:mm
    private String trangThai;
}