package com.yoga.management.nguoidung.dto;

import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminNguoiDungResponse {
    private Integer nguoiDungId;
    private String hoTen;
    private String email;
    private String soDienThoai;
    private String vaiTro;
    private Boolean trangThai;
    private LocalDateTime ngayTao;
    private Integer hlvId;
    private String chuyenMon;
    private Integer soNamKinhNghiem;
    private String tieuSu;
}