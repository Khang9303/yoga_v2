package com.yoga.management.thanhtoan.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StaffThanhToanResponse {
    private Integer thanhToanId;
    private Integer dangKyId;
    private Integer hocVienId;
    private String tenHocVien;
    private String emailHocVien;
    private String soDienThoai;
    private String tenKhoaHoc;
    private String tenLop;
    private BigDecimal soTien;
    private String phuongThucThanhToan;
    private String maGiaoDich;
    private String noiDungChuyenKhoan;
    private String trangThai;
    private String trangThaiDangKy;
    private LocalDateTime hanGiuCho;
    private LocalDateTime ngayThanhToan;
    private String tenNguoiXacNhan;
    private LocalDateTime ngayXacNhan;
    private String maHoaDon;
}