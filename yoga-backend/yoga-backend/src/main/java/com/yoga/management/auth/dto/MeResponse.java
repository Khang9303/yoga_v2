package com.yoga.management.auth.dto;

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
public class MeResponse {
    private Integer id;
    private String hoTen;
    private String email;
    private String soDienThoai;
    private String vaiTro;
    private Boolean emailDaXacThuc;
    private Boolean trangThai;
    private LocalDateTime ngayTao;
    private Integer hlvId;
}