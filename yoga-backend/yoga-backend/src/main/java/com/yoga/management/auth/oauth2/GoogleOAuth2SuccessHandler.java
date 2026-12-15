package com.yoga.management.auth.oauth2;

import com.yoga.management.common.exception.ResourceNotFoundException;
import com.yoga.management.common.security.JwtService;
import com.yoga.management.nguoidung.entity.HocVienProfile;
import com.yoga.management.nguoidung.entity.NguoiDung;
import com.yoga.management.nguoidung.entity.VaiTro;
import com.yoga.management.nguoidung.repository.HocVienProfileRepository;
import com.yoga.management.nguoidung.repository.NguoiDungRepository;
import com.yoga.management.nguoidung.repository.VaiTroRepository;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@RequiredArgsConstructor
@Slf4j
public class GoogleOAuth2SuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private static final ZoneId VIETNAM_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private final NguoiDungRepository nguoiDungRepository;
    private final VaiTroRepository vaiTroRepository;
    private final HocVienProfileRepository hocVienProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Value("${app.oauth2.success-redirect-url:http://localhost:5173/oauth2/callback}")
    private String successRedirectUrl;

    @Value("${app.oauth2.failure-redirect-url:http://localhost:5173/dang-nhap?oauth2Error=true}")
    private String failureRedirectUrl;

    @Override
    @Transactional
    public void onAuthenticationSuccess(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication) throws IOException, ServletException {

        OAuth2User oauth2User = (OAuth2User) authentication.getPrincipal();
        String email = oauth2User.getAttribute("email");
        Boolean emailVerified = oauth2User.getAttribute("email_verified");
        String fullName = oauth2User.getAttribute("name");

        if (email == null || email.isBlank() || Boolean.FALSE.equals(emailVerified)) {
            getRedirectStrategy().sendRedirect(
                    request,
                    response,
                    appendQuery(failureRedirectUrl, "error", "Email Google không hợp lệ hoặc chưa được xác thực"));
            return;
        }

        String normalizedEmail = email.trim().toLowerCase();
        LocalDateTime now = LocalDateTime.now(VIETNAM_ZONE);
        NguoiDung user = nguoiDungRepository.findByEmailIgnoreCase(normalizedEmail).orElse(null);

        if (user != null) {
            if (!Boolean.TRUE.equals(user.getTrangThai())) {
                getRedirectStrategy().sendRedirect(
                        request,
                        response,
                        appendQuery(failureRedirectUrl, "error", "Tài khoản đã bị khóa"));
                return;
            }
            if (!Boolean.TRUE.equals(user.getEmailDaXacThuc())) {
                user.setEmailDaXacThuc(true);
            }
            if ((user.getHoTen() == null || user.getHoTen().isBlank()) && fullName != null && !fullName.isBlank()) {
                user.setHoTen(fullName.trim());
            }
            user = nguoiDungRepository.save(user);
        } else {
            VaiTro roleHocVien = vaiTroRepository.findByTenVaiTro("ROLE_HOC_VIEN")
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Không tìm thấy vai trò ROLE_HOC_VIEN trong CSDL"));

            String displayName = (fullName != null && !fullName.isBlank())
                    ? fullName.trim()
                    : normalizedEmail.substring(0, normalizedEmail.indexOf('@'));

            NguoiDung newUser = NguoiDung.builder()
                    .vaiTro(roleHocVien)
                    .hoTen(displayName)
                    .email(normalizedEmail)
                    .matKhauHash(passwordEncoder.encode(UUID.randomUUID().toString()))
                    .provider("GOOGLE")
                    .emailDaXacThuc(true)
                    .trangThai(true)
                    .ngayTao(now)
                    .build();

            user = nguoiDungRepository.save(newUser);

            HocVienProfile profile = HocVienProfile.builder()
                    .nguoiDung(user)
                    .dongYChiaSeHLV(false)
                    .ngayCapNhat(now)
                    .build();
            hocVienProfileRepository.save(profile);
        }

        String jwtToken = jwtService.generateToken(user);
        String roleName = user.getVaiTro() != null ? user.getVaiTro().getTenVaiTro() : "ROLE_HOC_VIEN";

        String targetUrl = successRedirectUrl
                + (successRedirectUrl.contains("?") ? "&" : "?")
                + "token=" + urlEncode(jwtToken)
                + "&id=" + urlEncode(String.valueOf(user.getNguoiDungId()))
                + "&email=" + urlEncode(user.getEmail())
                + "&hoTen=" + urlEncode(user.getHoTen())
                + "&vaiTro=" + urlEncode(roleName);

        getRedirectStrategy().sendRedirect(request, response, targetUrl);
    }

    private String appendQuery(String baseUrl, String key, String value) {
        String sep = baseUrl.contains("?") ? "&" : "?";
        return baseUrl + sep + key + "=" + urlEncode(value);
    }

    private String urlEncode(String val) {
        return URLEncoder.encode(val != null ? val : "", StandardCharsets.UTF_8);
    }
}
