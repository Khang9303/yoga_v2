package com.yoga.management.thongbao.service;

import com.yoga.management.lophoc.entity.BuoiHoc;
import com.yoga.management.lophoc.repository.BuoiHocRepository;
import com.yoga.management.nguoidung.entity.NguoiDung;
import com.yoga.management.nguoidung.repository.NguoiDungRepository;
import com.yoga.management.thongbao.dto.GuiThongBaoEmailRequest;
import com.yoga.management.thongbao.dto.ThongBaoEmailResponse;
import com.yoga.management.thongbao.entity.ThongBaoEmail;
import com.yoga.management.thongbao.repository.ThongBaoEmailRepository;
import java.time.LocalDateTime;
import java.util.NoSuchElementException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class AdminEmailServiceImpl implements AdminEmailService {

    private final ThongBaoEmailRepository thongBaoEmailRepository;
    private final NguoiDungRepository nguoiDungRepository;
    private final BuoiHocRepository buoiHocRepository;
    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String mailFrom;

    @Override
    @Transactional(readOnly = true)
    public Page<ThongBaoEmailResponse> layDanhSach(
            String trangThai, String loaiThongBao, String keyword, Pageable pageable) {
        return thongBaoEmailRepository
                .searchAdminEmails(trangThai, loaiThongBao, keyword, pageable)
                .map(this::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public ThongBaoEmailResponse layChiTiet(Integer thongBaoId) {
        ThongBaoEmail entity = findByIdOrThrow(thongBaoId);
        return toResponse(entity);
    }

    @Override
    @Transactional
    public ThongBaoEmailResponse guiMoi(GuiThongBaoEmailRequest request) {
        NguoiDung nguoiNhan = nguoiDungRepository
                .findById(request.getNguoiNhanId())
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy người nhận"));

        BuoiHoc buoiHoc = null;
        if (request.getBuoiHocId() != null) {
            buoiHoc = buoiHocRepository
                    .findById(request.getBuoiHocId())
                    .orElseThrow(() -> new NoSuchElementException("Không tìm thấy buổi học"));
        }

        ThongBaoEmail entity = ThongBaoEmail.builder()
                .nguoiNhan(nguoiNhan)
                .buoiHoc(buoiHoc)
                .emailNhan(request.getEmailNhan().trim())
                .tieuDe(request.getTieuDe().trim())
                .noiDung(request.getNoiDung())
                .loaiThongBao(request.getLoaiThongBao().trim())
                .trangThai("CHO_GUI")
                .soLanThu(0)
                .ngayTao(LocalDateTime.now())
                .build();

        ThongBaoEmail saved = thongBaoEmailRepository.save(entity);
        return thucHienGui(saved);
    }

    @Override
    @Transactional
    public ThongBaoEmailResponse guiLai(Integer thongBaoId) {
        ThongBaoEmail entity = findByIdOrThrow(thongBaoId);
        return thucHienGui(entity);
    }

    private ThongBaoEmailResponse thucHienGui(ThongBaoEmail entity) {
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
            String errMsg = ex.getMessage() != null ? ex.getMessage() : "Lỗi gửi email";
            entity.setLoiGui(errMsg.length() > 500 ? errMsg.substring(0, 500) : errMsg);
            entity.setThoiGianGui(LocalDateTime.now());
        }

        return toResponse(thongBaoEmailRepository.save(entity));
    }

    private ThongBaoEmail findByIdOrThrow(Integer thongBaoId) {
        return thongBaoEmailRepository
                .findById(thongBaoId)
                .orElseThrow(() -> new NoSuchElementException("Không tìm thấy thông báo email #" + thongBaoId));
    }

    private ThongBaoEmailResponse toResponse(ThongBaoEmail tb) {
        return ThongBaoEmailResponse.builder()
                .thongBaoId(tb.getThongBaoId())
                .nguoiNhanId(tb.getNguoiNhan() != null ? tb.getNguoiNhan().getNguoiDungId() : null)
                .tenNguoiNhan(tb.getNguoiNhan() != null ? tb.getNguoiNhan().getHoTen() : "")
                .buoiHocId(tb.getBuoiHoc() != null ? tb.getBuoiHoc().getBuoiHocId() : null)
                .emailNhan(tb.getEmailNhan())
                .tieuDe(tb.getTieuDe())
                .noiDung(tb.getNoiDung())
                .loaiThongBao(tb.getLoaiThongBao())
                .trangThai(tb.getTrangThai())
                .soLanThu(tb.getSoLanThu())
                .loiGui(tb.getLoiGui())
                .ngayTao(tb.getNgayTao())
                .thoiGianGui(tb.getThoiGianGui())
                .build();
    }
}