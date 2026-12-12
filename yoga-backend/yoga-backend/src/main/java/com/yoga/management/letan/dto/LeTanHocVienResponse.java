package com.yoga.management.letan.dto;

import java.time.LocalDateTime;
import java.util.List;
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
public class LeTanHocVienResponse {
    private Integer hocVienId;
    private String hoTen;
    private String email;
    private String soDienThoai;
    private Boolean trangThai;
    private LocalDateTime ngayTao;
    private Integer tongBuoiConLai;
    private List<LeTanHocVienGoiItem> danhSachGoi;
}