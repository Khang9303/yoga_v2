package com.yoga.management.thongbao.dto;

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
public class ThongBaoEmailResponse {
    private Integer thongBaoId;
    private Integer nguoiNhanId;
    private String tenNguoiNhan;
    private Integer buoiHocId;
    private String emailNhan;
    private String tieuDe;
    private String noiDung;
    private String loaiThongBao;
    private String trangThai;
    private Integer soLanThu;
    private String loiGui;
    private LocalDateTime ngayTao;
    private LocalDateTime thoiGianGui;
}
