package com.yoga.management.hlv.dto;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HlvLichDayResponse {
    private Integer buoiHocId;
    private String tenBuoiHoc;
    private LocalDate ngayHoc;
    private LocalTime gioBatDau;
    private LocalTime gioKetThuc;
    private String loaiLich; // NHOM | 1ON1
    private String trangThai; // SAP_TOI | DANG_DIEN_RA | HOAN_THANH | HUY
    private Integer lopHocId;
    private String tenLop;
    private Integer phongId;
    private String tenPhong;
    private Integer sucChuaPhong;
    private Integer soHocVienDaDat;
    private List<HlvLichDayHocVienItem> danhSachHocVien;
}