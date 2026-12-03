package com.yoga.management.nguoidung.dto;

import java.util.List;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HlvPublicDetailDTO {
    private Integer hlvId;
    private String hoTen;
    private String chuyenMon;
    private Integer soNamKinhNghiem;
    private String tieuSu;
    private List<LopPhuTrachPublicDTO> lopDangPhuTrach;
}