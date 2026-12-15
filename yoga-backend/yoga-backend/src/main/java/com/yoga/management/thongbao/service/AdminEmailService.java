package com.yoga.management.thongbao.service;

import com.yoga.management.thongbao.dto.GuiThongBaoEmailRequest;
import com.yoga.management.thongbao.dto.ThongBaoEmailResponse;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface AdminEmailService {

    Page<ThongBaoEmailResponse> layDanhSach(
            String trangThai, String loaiThongBao, String keyword, Pageable pageable);

    ThongBaoEmailResponse layChiTiet(Integer thongBaoId);

    ThongBaoEmailResponse guiMoi(GuiThongBaoEmailRequest request);

    ThongBaoEmailResponse guiLai(Integer thongBaoId);
}
