package com.yoga.management.dangky.service;

import com.yoga.management.dangky.entity.DangKyHoc;
import com.yoga.management.dangky.entity.ThanhToan;
import com.yoga.management.dangky.repository.DangKyHocRepository;
import com.yoga.management.dangky.repository.ThanhToanRepository;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class HetHanGiuChoScheduler {

    private static final ZoneId VIETNAM_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private final DangKyHocRepository dangKyHocRepository;
    private final ThanhToanRepository thanhToanRepository;

    // Chạy mỗi 60 giây (60000 ms) để tự động giải phóng chỗ giữ quá HanGiuCho
    @Scheduled(fixedDelay = 60000)
    @Transactional
    public void xuLyHetHanGiuCho() {
        LocalDateTime now = LocalDateTime.now(VIETNAM_ZONE);
        List<DangKyHoc> expiredList = dangKyHocRepository.findExpiredHoldings(now);
        if (expiredList.isEmpty()) {
            return;
        }

        for (DangKyHoc dk : expiredList) {
            dk.setTrangThaiDangKy("HET_HAN");
        }
        dangKyHocRepository.saveAll(expiredList);

        List<Integer> dangKyIds = expiredList.stream()
                .map(DangKyHoc::getDangKyId)
                .toList();

        List<ThanhToan> pendingPayments = thanhToanRepository.findPendingByDangKyIds(dangKyIds);
        for (ThanhToan tt : pendingPayments) {
            tt.setTrangThai("THAT_BAI");
        }
        if (!pendingPayments.isEmpty()) {
            thanhToanRepository.saveAll(pendingPayments);
        }

        log.info(
                "Đã chuyển {} đơn đăng ký quá hạn giữ chỗ sang HET_HAN và {} giao dịch sang THAT_BAI lúc {}",
                expiredList.size(),
                pendingPayments.size(),
                now);
    }
}