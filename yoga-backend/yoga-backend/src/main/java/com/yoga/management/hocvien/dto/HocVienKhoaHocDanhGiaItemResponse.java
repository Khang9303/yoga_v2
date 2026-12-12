package com.yoga.management.hocvien.dto;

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
public class HocVienKhoaHocDanhGiaItemResponse {
    private Integer khoaHocId;
    private String tenKhoaHoc;
    private String capDo;
    private String hinhThuc;
    private Integer soBuoiCoMat;
}