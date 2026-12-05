package com.yoga.management.nguoidung.dto;

import java.time.LocalTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminGioLamViecResponse {
    private Integer ranhId;
    private Integer hlvId;
    private String tenHlv;
    private Integer thu;
    private LocalTime gioBatDau;
    private LocalTime gioKetThuc;
    private Boolean trangThai;
}