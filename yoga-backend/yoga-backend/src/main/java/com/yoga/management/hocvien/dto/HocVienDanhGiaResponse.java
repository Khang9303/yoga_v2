package com.yoga.management.hocvien.dto;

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
public class HocVienDanhGiaResponse {
    private Integer danhGiaId;
    private Integer buoiHocId;
    private String tenBuoiHoc;
    private String ngayHoc;
    private String tenHlv;
    private Integer khoaHocId;
    private String tenKhoaHoc;
    private Integer soSao;
    private String nhanXet;
    private LocalDateTime ngayDanhGia;
}