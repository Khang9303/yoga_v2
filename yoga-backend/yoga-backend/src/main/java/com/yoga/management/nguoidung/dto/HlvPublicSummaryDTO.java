package com.yoga.management.nguoidung.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HlvPublicSummaryDTO {
    private Integer hlvId;
    private String hoTen;
    private String chuyenMon;
    private Integer soNamKinhNghiem;
    private String tieuSu;
}