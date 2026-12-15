package com.yoga.management.thongbao.service;

import com.yoga.management.dangky.entity.DatLich;
import com.yoga.management.dangky.repository.DatLichRepository;
import com.yoga.management.thongbao.entity.ThongBaoEmail;
import java.time.LocalDate;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
@Slf4j
public class NhacLichVaRetryEmailScheduler {

    private final DatLichRepository datLichRepository;
    private final ThongBaoEmailAsyncService thongBaoEmailAsyncService;

    // Chạy mỗi ngày lúc 07:00 nhắc các buổi học diễn ra vào ngày mai (trước ~24h)
    
    @Scheduled(cron = "0 0 7 * * *", zone = "Asia/Ho_Chi_Minh")
//    @Scheduled(cron = "0 */1 * * * *", zone = "Asia/Ho_Chi_Minh")
    @Transactional
    public void taoEmailNhacLichNgayMai() {
        LocalDate ngayMai = LocalDate.now().plusDays(1);
        List<DatLich> dsDatLich = datLichRepository.findAll();
        int count = 0;
        for (DatLich dl : dsDatLich) {
            if (!"DA_DAT".equals(dl.getTrangThai()) || dl.getBuoiHoc() == null || dl.getHocVien() == null) {
                continue;
            }
            if ("HUY".equals(dl.getBuoiHoc().getTrangThai())) {
                continue;
            }
            if (ngayMai.equals(dl.getBuoiHoc().getNgayHoc())) {
                ThongBaoEmail created =
                        thongBaoEmailAsyncService.taoThongBaoNhacLich(dl.getHocVien(), dl.getBuoiHoc());
                if (created != null) {
                    thongBaoEmailAsyncService.guiBatDongBo(created.getThongBaoId());
                    count++;
                }
            }
        }
        if (count > 0) {
            log.info("Đã tạo và kích hoạt gửi {} email nhắc lịch cho ngày {}", count, ngayMai);
        }
    }

    // Thử lại các email CHO_GUI / THAT_BAI (soLanThu < 3) mỗi 10 phút
    @Scheduled(fixedDelay = 600_000L, initialDelay = 60_000L)
    public void thuLaiEmailLoiDinhKy() {
        thongBaoEmailAsyncService.thuLaiCacEmailLoi();
    }
}
