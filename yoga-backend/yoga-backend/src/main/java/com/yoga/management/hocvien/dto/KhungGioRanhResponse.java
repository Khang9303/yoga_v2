package com.yoga.management.hocvien.dto;

import java.time.LocalTime;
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
public class KhungGioRanhResponse {
    private LocalTime gioBatDau;
    private LocalTime gioKetThuc;
    private Integer doDaiPhut;
}