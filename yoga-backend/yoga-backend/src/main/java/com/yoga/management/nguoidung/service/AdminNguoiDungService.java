package com.yoga.management.nguoidung.service;

import com.yoga.management.common.exception.ResourceNotFoundException;
import com.yoga.management.nguoidung.dto.AdminCreateNhanSuRequest;
import com.yoga.management.nguoidung.dto.AdminNguoiDungResponse;
import com.yoga.management.nguoidung.dto.AdminUpdateNguoiDungRequest;
import com.yoga.management.nguoidung.entity.HuanLuyenVien;
import com.yoga.management.nguoidung.entity.NguoiDung;
import com.yoga.management.nguoidung.entity.VaiTro;
import com.yoga.management.nguoidung.repository.HuanLuyenVienRepository;
import com.yoga.management.nguoidung.repository.NguoiDungRepository;
import com.yoga.management.nguoidung.repository.VaiTroRepository;
import java.time.LocalDateTime;
import java.time.ZoneId;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class AdminNguoiDungService {

    private static final ZoneId VIETNAM_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private final NguoiDungRepository nguoiDungRepository;
    private final VaiTroRepository vaiTroRepository;
    private final HuanLuyenVienRepository huanLuyenVienRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public Page<AdminNguoiDungResponse> getDanhSachNguoiDung(
            String vaiTro, Boolean trangThai, String keyword, Pageable pageable) {
        String cleanRole = (vaiTro != null && !vaiTro.isBlank()) ? vaiTro.trim().toUpperCase() : null;
        String cleanKeyword = (keyword != null) ? keyword.trim() : null;

        return nguoiDungRepository
                .searchAdminNguoiDung(cleanRole, trangThai, cleanKeyword, pageable)
                .map(this::toResponse);
    }

    @Transactional
    public AdminNguoiDungResponse createNhanSu(AdminCreateNhanSuRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (nguoiDungRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Email đã tồn tại trong hệ thống: " + normalizedEmail);
        }

        String targetRole = request.getVaiTro().trim().toUpperCase();
        VaiTro role = vaiTroRepository.findByTenVaiTro(targetRole)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy vai trò: " + targetRole));

        NguoiDung user = NguoiDung.builder()
                .vaiTro(role)
                .hoTen(request.getHoTen().trim())
                .email(normalizedEmail)
                .soDienThoai(normalizeNullable(request.getSoDienThoai()))
                .matKhauHash(passwordEncoder.encode(request.getMatKhauTam()))
                .provider("LOCAL")
                .emailDaXacThuc(true)
                .trangThai(true)
                .ngayTao(LocalDateTime.now(VIETNAM_ZONE))
                .build();

        NguoiDung savedUser = nguoiDungRepository.save(user);

        if ("ROLE_HLV".equals(targetRole)) {
            HuanLuyenVien hlv = HuanLuyenVien.builder()
                    .nguoiDung(savedUser)
                    .chuyenMon(normalizeNullable(request.getChuyenMon()))
                    .soNamKinhNghiem(request.getSoNamKinhNghiem() != null ? request.getSoNamKinhNghiem() : 0)
                    .tieuSu(normalizeNullable(request.getTieuSu()))
                    .trangThai(true)
                    .build();
            huanLuyenVienRepository.save(hlv);
        }

        return toResponse(savedUser);
    }

    @Transactional
    public AdminNguoiDungResponse updateNguoiDung(
            Integer nguoiDungId, AdminUpdateNguoiDungRequest request) {
        NguoiDung user = nguoiDungRepository.findById(nguoiDungId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy người dùng với mã: " + nguoiDungId));

        user.setHoTen(request.getHoTen().trim());
        user.setSoDienThoai(normalizeNullable(request.getSoDienThoai()));
        user.setTrangThai(request.getTrangThai());
        NguoiDung saved = nguoiDungRepository.save(user);

        if ("ROLE_HLV".equals(saved.getVaiTro().getTenVaiTro())) {
            HuanLuyenVien hlv = huanLuyenVienRepository
                    .findByNguoiDung_NguoiDungId(saved.getNguoiDungId())
                    .orElseGet(() -> HuanLuyenVien.builder()
                            .nguoiDung(saved)
                            .soNamKinhNghiem(0)
                            .build());

            hlv.setChuyenMon(normalizeNullable(request.getChuyenMon()));
            hlv.setSoNamKinhNghiem(
                    request.getSoNamKinhNghiem() != null ? request.getSoNamKinhNghiem() : 0);
            hlv.setTieuSu(normalizeNullable(request.getTieuSu()));
            hlv.setTrangThai(request.getTrangThai());
            huanLuyenVienRepository.save(hlv);
        }

        return toResponse(saved);
    }

    @Transactional
    public AdminNguoiDungResponse updateKhoaTaiKhoan(Integer nguoiDungId, boolean trangThaiMoi) {
        NguoiDung user = nguoiDungRepository.findById(nguoiDungId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy người dùng với mã: " + nguoiDungId));

        user.setTrangThai(trangThaiMoi);
        NguoiDung saved = nguoiDungRepository.save(user);

        if ("ROLE_HLV".equals(saved.getVaiTro().getTenVaiTro())) {
            huanLuyenVienRepository.findByNguoiDung_NguoiDungId(saved.getNguoiDungId())
                    .ifPresent(hlv -> {
                        hlv.setTrangThai(trangThaiMoi);
                        huanLuyenVienRepository.save(hlv);
                    });
        }

        return toResponse(saved);
    }

    @Transactional
    public void resetMatKhau(Integer nguoiDungId, String matKhauMoi) {
        NguoiDung user = nguoiDungRepository.findById(nguoiDungId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy người dùng với mã: " + nguoiDungId));

        user.setMatKhauHash(passwordEncoder.encode(matKhauMoi));
        nguoiDungRepository.save(user);
    }

    private String normalizeNullable(String input) {
        if (input == null) return null;
        String trimmed = input.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private AdminNguoiDungResponse toResponse(NguoiDung user) {
        Integer hlvId = null;
        String chuyenMon = null;
        Integer soNamKn = null;
        String tieuSu = null;

        if ("ROLE_HLV".equals(user.getVaiTro().getTenVaiTro())) {
            HuanLuyenVien hlv = huanLuyenVienRepository
                    .findByNguoiDung_NguoiDungId(user.getNguoiDungId())
                    .orElse(null);
            if (hlv != null) {
                hlvId = hlv.getHlvId();
                chuyenMon = hlv.getChuyenMon();
                soNamKn = hlv.getSoNamKinhNghiem();
                tieuSu = hlv.getTieuSu();
            }
        }

        return AdminNguoiDungResponse.builder()
                .nguoiDungId(user.getNguoiDungId())
                .hoTen(user.getHoTen())
                .email(user.getEmail())
                .soDienThoai(user.getSoDienThoai())
                .vaiTro(user.getVaiTro().getTenVaiTro())
                .trangThai(user.getTrangThai())
                .ngayTao(user.getNgayTao())
                .hlvId(hlvId)
                .chuyenMon(chuyenMon)
                .soNamKinhNghiem(soNamKn)
                .tieuSu(tieuSu)
                .build();
    }
}