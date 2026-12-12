package com.yoga.management.letan.dto;

import java.time.LocalDateTime;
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
public class LeTanTaoHocVienResponse {
    private Integer hocVienId;
    private String hoTen;
    private String email;
    private String soDienThoai;
    private String vaiTro;
    private Boolean trangThai;
    private LocalDateTime ngayTao;
    private String matKhauTam;
    private String thongDiep;
}