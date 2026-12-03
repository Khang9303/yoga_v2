package com.yoga.management.auth.service;

import com.yoga.management.auth.dto.AuthResponse;
import com.yoga.management.auth.dto.LoginRequest;
import com.yoga.management.auth.dto.RegisterRequest;
import com.yoga.management.auth.dto.RegisterResponse;
import com.yoga.management.common.exception.BusinessConflictException;
import com.yoga.management.common.exception.ResourceNotFoundException;
import com.yoga.management.common.security.JwtService;
import com.yoga.management.nguoidung.entity.HocVienProfile;
import com.yoga.management.nguoidung.entity.NguoiDung;
import com.yoga.management.nguoidung.entity.VaiTro;
import com.yoga.management.nguoidung.repository.HocVienProfileRepository;
import com.yoga.management.nguoidung.repository.NguoiDungRepository;
import com.yoga.management.nguoidung.repository.VaiTroRepository;
import java.time.LocalDateTime;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final NguoiDungRepository nguoiDungRepository;
    private final VaiTroRepository vaiTroRepository;
    private final HocVienProfileRepository hocVienProfileRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    @Transactional
    public RegisterResponse registerHocVien(RegisterRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (nguoiDungRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new BusinessConflictException("Email này đã được đăng ký trong hệ thống");
        }

        VaiTro roleHocVien = vaiTroRepository.findByTenVaiTro("ROLE_HOC_VIEN")
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy vai trò ROLE_HOC_VIEN trong CSDL"));

        String phone = (request.getSoDienThoai() != null && !request.getSoDienThoai().isBlank())
                ? request.getSoDienThoai().trim()
                : null;

        NguoiDung nguoiDung = NguoiDung.builder()
                .vaiTro(roleHocVien)
                .hoTen(request.getHoTen().trim())
                .email(normalizedEmail)
                .soDienThoai(phone)
                .matKhauHash(passwordEncoder.encode(request.getMatKhau()))
                .provider("LOCAL")
                .emailDaXacThuc(false)
                .trangThai(true)
                .ngayTao(LocalDateTime.now())
                .build();

        NguoiDung savedUser = nguoiDungRepository.save(nguoiDung);

        HocVienProfile profile = HocVienProfile.builder()
                .nguoiDung(savedUser)
                .dongYChiaSeHLV(false)
                .ngayCapNhat(LocalDateTime.now())
                .build();
        hocVienProfileRepository.save(profile);

        return RegisterResponse.builder()
                .id(savedUser.getNguoiDungId())
                .hoTen(savedUser.getHoTen())
                .email(savedUser.getEmail())
                .soDienThoai(savedUser.getSoDienThoai())
                .vaiTro(roleHocVien.getTenVaiTro())
                .message("Đăng ký tài khoản học viên thành công!")
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.getMatKhau())
        );

        NguoiDung nguoiDung = nguoiDungRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new BadCredentialsException("Email hoặc mật khẩu không chính xác"));

        String token = jwtService.generateToken(nguoiDung);

        return AuthResponse.builder()
                .accessToken(token)
                .user(AuthResponse.UserInfo.builder()
                        .id(nguoiDung.getNguoiDungId())
                        .hoTen(nguoiDung.getHoTen())
                        .email(nguoiDung.getEmail())
                        .vaiTro(nguoiDung.getVaiTro().getTenVaiTro())
                        .build())
                .build();
    }
}