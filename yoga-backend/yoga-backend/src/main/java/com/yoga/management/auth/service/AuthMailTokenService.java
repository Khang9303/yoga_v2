package com.yoga.management.auth.service;

import com.yoga.management.common.exception.ResourceNotFoundException;
import com.yoga.management.nguoidung.entity.NguoiDung;
import com.yoga.management.nguoidung.repository.NguoiDungRepository;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthMailTokenService {

    private record TokenEntry(Integer userId, Instant expiresAt) {}

    private final NguoiDungRepository nguoiDungRepository;
    private final PasswordEncoder passwordEncoder;
    private final JavaMailSender mailSender;

    private final Map<String, TokenEntry> verifyTokens = new ConcurrentHashMap<>();
    private final Map<String, TokenEntry> resetTokens = new ConcurrentHashMap<>();

    @Value("${spring.mail.username:}")
    private String mailFrom;

    @Value("${app.frontend.url:http://localhost:5173}")
    private String frontendUrl;

    @Transactional(readOnly = true)
    public void guiEmailXacThuc(String emailRaw) {
        String email = emailRaw.trim().toLowerCase();
        NguoiDung user = nguoiDungRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản với email: " + email));

        if (Boolean.TRUE.equals(user.getEmailDaXacThuc())) {
            return;
        }

        String token = UUID.randomUUID().toString();
        verifyTokens.put(token, new TokenEntry(user.getNguoiDungId(), Instant.now().plus(24, ChronoUnit.HOURS)));

        String link = frontendUrl + "/xac-thuc-email?token=" + token;
        guiMailAsync(
                user.getEmail(),
                "[Yoga Studio] Xác thực địa chỉ email",
                "Xin chào " + user.getHoTen() + ",\n\n"
                        + "Vui lòng xác thực tài khoản của bạn bằng cách mở liên kết sau (hiệu lực 24 giờ):\n"
                        + link + "\n\n"
                        + "Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email.");
    }

    @Transactional
    public String xacThucEmail(String token) {
        if (token == null || token.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Token xác thực không hợp lệ");
        }
        TokenEntry entry = verifyTokens.remove(token.trim());
        if (entry == null || Instant.now().isAfter(entry.expiresAt())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Token xác thực đã hết hạn hoặc không tồn tại");
        }

        NguoiDung user = nguoiDungRepository.findById(entry.userId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng"));
        user.setEmailDaXacThuc(true);
        nguoiDungRepository.save(user);
        return "Xác thực email thành công cho tài khoản " + user.getEmail();
    }

    @Transactional(readOnly = true)
    public void guiEmailQuenMatKhau(String emailRaw) {
        String email = emailRaw.trim().toLowerCase();
        nguoiDungRepository.findByEmailIgnoreCase(email).ifPresent(user -> {
            if (!Boolean.TRUE.equals(user.getTrangThai()) || user.getMatKhauHash() == null) {
                return;
            }
            String token = UUID.randomUUID().toString();
            resetTokens.put(token, new TokenEntry(user.getNguoiDungId(), Instant.now().plus(15, ChronoUnit.MINUTES)));

            String link = frontendUrl + "/dat-lai-mat-khau?token=" + token;
            guiMailAsync(
                    user.getEmail(),
                    "[Yoga Studio] Yêu cầu đặt lại mật khẩu",
                    "Xin chào " + user.getHoTen() + ",\n\n"
                            + "Bạn đã yêu cầu đặt lại mật khẩu. Mở liên kết sau (hiệu lực 15 phút):\n"
                            + link + "\n\n"
                            + "Nếu không phải bạn yêu cầu, hãy bỏ qua email này.");
        });
    }

    @Transactional
    public String datLaiMatKhau(String token, String matKhauMoi) {
        if (token == null || token.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Token đặt lại mật khẩu không hợp lệ");
        }
        TokenEntry entry = resetTokens.remove(token.trim());
        if (entry == null || Instant.now().isAfter(entry.expiresAt())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Token đã hết hạn hoặc không hợp lệ");
        }

        NguoiDung user = nguoiDungRepository.findById(entry.userId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng"));
        user.setMatKhauHash(passwordEncoder.encode(matKhauMoi));
        nguoiDungRepository.save(user);
        return "Đặt lại mật khẩu thành công. Bạn có thể đăng nhập bằng mật khẩu mới.";
    }

    @Async
    public void guiMailAsync(String to, String subject, String body) {
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            if (mailFrom != null && !mailFrom.isBlank()) {
                msg.setFrom(mailFrom);
            }
            msg.setTo(to);
            msg.setSubject(subject);
            msg.setText(body);
            mailSender.send(msg);
        } catch (Exception ex) {
            log.warn("Không gửi được email tới {}: {}", to, ex.getMessage());
        }
    }
}
