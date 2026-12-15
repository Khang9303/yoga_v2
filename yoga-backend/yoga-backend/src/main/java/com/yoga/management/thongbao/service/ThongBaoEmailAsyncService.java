package com.yoga.management.thongbao.service;

import com.yoga.management.lophoc.entity.BuoiHoc;
import com.yoga.management.nguoidung.entity.NguoiDung;
import com.yoga.management.thongbao.entity.ThongBaoEmail;
import com.yoga.management.thongbao.repository.ThongBaoEmailRepository;
import java.math.BigDecimal;
import java.text.NumberFormat;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class ThongBaoEmailAsyncService {

    private static final int MAX_RETRY = 3;
    private static final Locale VIETNAM_LOCALE = new Locale("vi", "VN");

    private final ThongBaoEmailRepository thongBaoEmailRepository;
    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String mailFrom;

    @Transactional
    public ThongBaoEmail taoThongBaoThanhToanVaHoaDon(
            NguoiDung nguoiNhan, String maHoaDon, BigDecimal soTien, String ghiChu) {
        String formattedMoney = formatVnd(soTien);
        ThongBaoEmail entity = ThongBaoEmail.builder()
                .nguoiNhan(nguoiNhan)
                .buoiHoc(null)
                .emailNhan(nguoiNhan.getEmail())
                .tieuDe("[Yoga Studio] Xác nhận thanh toán & Hóa đơn " + maHoaDon)
                .noiDung("Xin chào " + nguoiNhan.getHoTen() + ",\n\n"
                        + "Thanh toán của bạn đã được xác nhận thành công.\n"
                        + "Mã hóa đơn: " + maHoaDon + "\n"
                        + "Số tiền: " + formattedMoney + "\n"
                        + (ghiChu != null && !ghiChu.isBlank() ? "Ghi chú: " + ghiChu + "\n" : "")
                        + "\nCảm ơn bạn đã tập luyện cùng Yoga Studio!")
                .loaiThongBao("HOA_DON")
                .trangThai("CHO_GUI")
                .soLanThu(0)
                .ngayTao(LocalDateTime.now())
                .build();
        return thongBaoEmailRepository.save(entity);
    }

    @Transactional
    public ThongBaoEmail taoThongBaoNhacLich(NguoiDung nguoiNhan, BuoiHoc buoiHoc) {
        if (thongBaoEmailRepository.existsByNguoiNhan_NguoiDungIdAndBuoiHoc_BuoiHocIdAndLoaiThongBao(
                nguoiNhan.getNguoiDungId(), buoiHoc.getBuoiHocId(), "NHAC_LICH_HOC")) {
            return null;
        }
        ThongBaoEmail entity = ThongBaoEmail.builder()
                .nguoiNhan(nguoiNhan)
                .buoiHoc(buoiHoc)
                .emailNhan(nguoiNhan.getEmail())
                .tieuDe("[Yoga Studio] Nhắc lịch học: " + buoiHoc.getTenBuoiHoc())
                .noiDung("Xin chào " + nguoiNhan.getHoTen() + ",\n\n"
                        + "Bạn có buổi học sắp diễn ra:\n"
                        + "- Buổi học: " + buoiHoc.getTenBuoiHoc() + "\n"
                        + "- Ngày: " + buoiHoc.getNgayHoc() + "\n"
                        + "- Giờ: " + buoiHoc.getGioBatDau() + " - " + buoiHoc.getGioKetThuc() + "\n"
                        + "\nVui lòng có mặt trước giờ tập khoảng 10 phút.")
                .loaiThongBao("NHAC_LICH_HOC")
                .trangThai("CHO_GUI")
                .soLanThu(0)
                .ngayTao(LocalDateTime.now())
                .build();
        return thongBaoEmailRepository.save(entity);
    }

    @Async
    @Transactional
    public void guiBatDongBo(Integer thongBaoId) {
        if (thongBaoId == null) {
            return;
        }
        thongBaoEmailRepository.findById(thongBaoId).ifPresent(this::thucHienGuiNoiBo);
    }

    @Transactional
    public void thuLaiCacEmailLoi() {
        List<ThongBaoEmail> candidates =
                thongBaoEmailRepository.findTop50ByTrangThaiInAndSoLanThuLessThanOrderByNgayTaoAsc(
                        List.of("CHO_GUI", "THAT_BAI"), MAX_RETRY);
        for (ThongBaoEmail item : candidates) {
            thucHienGuiNoiBo(item);
        }
    }

    private void thucHienGuiNoiBo(ThongBaoEmail entity) {
        int currentAttempt = entity.getSoLanThu() != null ? entity.getSoLanThu() : 0;
        entity.setSoLanThu(currentAttempt + 1);
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            if (mailFrom != null && !mailFrom.isBlank()) {
                message.setFrom(mailFrom);
            }
            message.setTo(entity.getEmailNhan());
            message.setSubject(entity.getTieuDe());
            message.setText(entity.getNoiDung());
            mailSender.send(message);

            entity.setTrangThai("DA_GUI");
            entity.setLoiGui(null);
            entity.setThoiGianGui(LocalDateTime.now());
        } catch (Exception ex) {
            log.warn("Gửi email thất bại cho thông báo #{}: {}", entity.getThongBaoId(), ex.getMessage());
            entity.setTrangThai("THAT_BAI");
            String msg = ex.getMessage() != null ? ex.getMessage() : "Lỗi gửi email";
            entity.setLoiGui(msg.length() > 500 ? msg.substring(0, 500) : msg);
            entity.setThoiGianGui(LocalDateTime.now());
        }
        thongBaoEmailRepository.save(entity);
    }

    private String formatVnd(BigDecimal amount) {
        BigDecimal safe = amount != null ? amount : BigDecimal.ZERO;
        return NumberFormat.getInstance(VIETNAM_LOCALE).format(safe) + " ₫";
    }
}
