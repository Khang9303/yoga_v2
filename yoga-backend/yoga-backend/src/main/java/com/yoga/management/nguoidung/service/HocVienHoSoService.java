package com.yoga.management.nguoidung.service;

import com.yoga.management.common.exception.ResourceNotFoundException;
import com.yoga.management.nguoidung.dto.DoiMatKhauRequest;
import com.yoga.management.nguoidung.dto.HocVienHoSoResponse;
import com.yoga.management.nguoidung.dto.UpdateHocVienHoSoRequest;
import com.yoga.management.nguoidung.entity.HocVienProfile;
import com.yoga.management.nguoidung.entity.NguoiDung;
import com.yoga.management.nguoidung.repository.HocVienProfileRepository;
import com.yoga.management.nguoidung.repository.NguoiDungRepository;
import java.time.LocalDateTime;
import java.time.ZoneId;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class HocVienHoSoService {

    private static final ZoneId VIETNAM_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private final NguoiDungRepository nguoiDungRepository;
    private final HocVienProfileRepository hocVienProfileRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public HocVienHoSoResponse getHoSoCuaToi() {
        NguoiDung user = getCurrentNguoiDung();
        HocVienProfile profile = getOrCreateProfile(user);
        return toResponse(user, profile);
    }

    @Transactional
    public HocVienHoSoResponse capNhatHoSoCuaToi(UpdateHocVienHoSoRequest request) {
        NguoiDung user = getCurrentNguoiDung();
        HocVienProfile profile = getOrCreateProfile(user);

        user.setHoTen(request.getHoTen().trim());
        String sdt = request.getSoDienThoai() != null ? request.getSoDienThoai().trim() : null;
        user.setSoDienThoai((sdt == null || sdt.isEmpty()) ? null : sdt);
        nguoiDungRepository.save(user);

        profile.setTienSuBenhLy(normalizeNullableText(request.getTienSuBenhLy()));
        profile.setMucTieuTapLuyen(normalizeNullableText(request.getMucTieuTapLuyen()));
        profile.setGhiChuChoHLV(normalizeNullableText(request.getGhiChuChoHLV()));
        profile.setDongYChiaSeHLV(Boolean.TRUE.equals(request.getDongYChiaSeHLV()));
        profile.setNgayCapNhat(LocalDateTime.now(VIETNAM_ZONE));
        HocVienProfile savedProfile = hocVienProfileRepository.save(profile);

        return toResponse(user, savedProfile);
    }

    @Transactional
    public void doiMatKhau(DoiMatKhauRequest request) {
        NguoiDung user = getCurrentNguoiDung();
        if (!"LOCAL".equalsIgnoreCase(user.getProvider()) || user.getMatKhauHash() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Tài khoản đăng nhập qua Google không sử dụng mật khẩu cục bộ");
        }
        if (!passwordEncoder.matches(request.getMatKhauHienTai(), user.getMatKhauHash())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Mật khẩu hiện tại không chính xác");
        }
        user.setMatKhauHash(passwordEncoder.encode(request.getMatKhauMoi()));
        nguoiDungRepository.save(user);
    }

    private NguoiDung getCurrentNguoiDung() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getName() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Chưa đăng nhập");
        }
        String email = auth.getName().trim();
        return nguoiDungRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng: " + email));
    }

    private HocVienProfile getOrCreateProfile(NguoiDung user) {
        return hocVienProfileRepository.findById(user.getNguoiDungId())
                .orElseGet(() -> hocVienProfileRepository.save(
                        HocVienProfile.builder()
                                .nguoiDung(user)
                                .dongYChiaSeHLV(false)
                                .ngayCapNhat(LocalDateTime.now(VIETNAM_ZONE))
                                .build()));
    }

    private String normalizeNullableText(String val) {
        if (val == null) return null;
        String trimmed = val.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private HocVienHoSoResponse toResponse(NguoiDung user, HocVienProfile profile) {
        return HocVienHoSoResponse.builder()
                .hocVienId(user.getNguoiDungId())
                .hoTen(user.getHoTen())
                .email(user.getEmail())
                .soDienThoai(user.getSoDienThoai())
                .provider(user.getProvider())
                .tienSuBenhLy(profile.getTienSuBenhLy())
                .mucTieuTapLuyen(profile.getMucTieuTapLuyen())
                .ghiChuChoHLV(profile.getGhiChuChoHLV())
                .dongYChiaSeHLV(Boolean.TRUE.equals(profile.getDongYChiaSeHLV()))
                .ngayCapNhat(profile.getNgayCapNhat())
                .build();
    }
}