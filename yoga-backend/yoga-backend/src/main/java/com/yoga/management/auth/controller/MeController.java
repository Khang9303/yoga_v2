package com.yoga.management.auth.controller;

import com.yoga.management.auth.dto.MeResponse;
import com.yoga.management.common.exception.ResourceNotFoundException;
import com.yoga.management.nguoidung.entity.HuanLuyenVien;
import com.yoga.management.nguoidung.entity.NguoiDung;
import com.yoga.management.nguoidung.repository.HuanLuyenVienRepository;
import com.yoga.management.nguoidung.repository.NguoiDungRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Tag(name = "1. Xác thực & Tài khoản", description = "Thông tin phiên đăng nhập hiện tại")
public class MeController {

    private final NguoiDungRepository nguoiDungRepository;
    private final HuanLuyenVienRepository huanLuyenVienRepository;

    @GetMapping("/me")
    @Operation(summary = "Lấy thông tin tài khoản đang đăng nhập")
    public ResponseEntity<MeResponse> getCurrentUser(Authentication authentication) {
        String email = authentication.getName();
        NguoiDung nguoiDung = nguoiDungRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy thông tin người dùng"));

        Integer hlvId = null;
        if ("ROLE_HLV".equals(nguoiDung.getVaiTro().getTenVaiTro())) {
            hlvId = huanLuyenVienRepository.findByNguoiDung_NguoiDungId(nguoiDung.getNguoiDungId())
                    .map(HuanLuyenVien::getHlvId)
                    .orElse(null);
        }

        MeResponse response = MeResponse.builder()
                .id(nguoiDung.getNguoiDungId())
                .hoTen(nguoiDung.getHoTen())
                .email(nguoiDung.getEmail())
                .soDienThoai(nguoiDung.getSoDienThoai())
                .vaiTro(nguoiDung.getVaiTro().getTenVaiTro())
                .emailDaXacThuc(nguoiDung.getEmailDaXacThuc())
                .trangThai(nguoiDung.getTrangThai())
                .ngayTao(nguoiDung.getNgayTao())
                .hlvId(hlvId)
                .build();

        return ResponseEntity.ok(response);
    }
}