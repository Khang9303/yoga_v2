package com.yoga.management.letan.service;

import com.yoga.management.common.exception.ResourceNotFoundException;
import com.yoga.management.dangky.entity.DangKyHoc;
import com.yoga.management.dangky.repository.DangKyHocRepository;
import com.yoga.management.letan.dto.LeTanHocVienGoiItem;
import com.yoga.management.letan.dto.LeTanHocVienResponse;
import com.yoga.management.letan.dto.LeTanTaoHocVienRequest;
import com.yoga.management.letan.dto.LeTanTaoHocVienResponse;
import com.yoga.management.nguoidung.entity.HocVienProfile;
import com.yoga.management.nguoidung.entity.NguoiDung;
import com.yoga.management.nguoidung.entity.VaiTro;
import com.yoga.management.nguoidung.repository.HocVienProfileRepository;
import com.yoga.management.nguoidung.repository.NguoiDungRepository;
import com.yoga.management.nguoidung.repository.VaiTroRepository;
import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class LeTanHocVienService {

    private static final ZoneId ZONE_VN = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final String TEMP_PASSWORD_CHARS =
            "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#$";

    private final NguoiDungRepository nguoiDungRepository;
    private final VaiTroRepository vaiTroRepository;
    private final HocVienProfileRepository hocVienProfileRepository;
    private final DangKyHocRepository dangKyHocRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public List<LeTanHocVienResponse> traCuuHocVien(String keyword) {
        String kw = keyword == null ? "" : keyword.trim().toLowerCase(Locale.ROOT);

        List<NguoiDung> students = nguoiDungRepository.findAll().stream()
                .filter(u -> u.getVaiTro() != null
                        && "ROLE_HOC_VIEN".equalsIgnoreCase(u.getVaiTro().getTenVaiTro()))
                .filter(u -> {
                    if (kw.isEmpty()) {
                        return true;
                    }
                    String hoTen = u.getHoTen() != null ? u.getHoTen().toLowerCase(Locale.ROOT) : "";
                    String email = u.getEmail() != null ? u.getEmail().toLowerCase(Locale.ROOT) : "";
                    String sdt = u.getSoDienThoai() != null ? u.getSoDienThoai().toLowerCase(Locale.ROOT) : "";
                    return hoTen.contains(kw) || email.contains(kw) || sdt.contains(kw);
                })
                .toList();

        if (students.isEmpty()) {
            return List.of();
        }

        Map<Integer, List<DangKyHoc>> goiByHocVien = new LinkedHashMap<>();
        for (NguoiDung hv : students) {
            List<DangKyHoc> listDk = dangKyHocRepository.findAllByHocVienIdOrderByNgayDangKyDesc(hv.getNguoiDungId());
            goiByHocVien.put(hv.getNguoiDungId(), listDk);
        }

        List<LeTanHocVienResponse> result = new ArrayList<>();
        for (NguoiDung hv : students) {
            List<DangKyHoc> rawList = goiByHocVien.getOrDefault(hv.getNguoiDungId(), Collections.emptyList());
            List<LeTanHocVienGoiItem> goiItems = new ArrayList<>();
            int totalRemaining = 0;

            for (DangKyHoc dk : rawList) {
                int toiDa = dk.getSoBuoiToiDa() != null ? dk.getSoBuoiToiDa() : 0;
                int daDung = dk.getSoBuoiDaDung() != null ? dk.getSoBuoiDaDung() : 0;
                int conLai = Math.max(0, toiDa - daDung);

                boolean activePackage = "THANH_CONG".equals(dk.getTrangThaiDangKy())
                        || "DA_THANH_TOAN".equals(dk.getTrangThaiThanhToan());
                if (activePackage) {
                    totalRemaining += conLai;
                }

                BigDecimal giaTien = (dk.getKhoaHoc() != null && dk.getKhoaHoc().getGiaTien() != null)
                        ? dk.getKhoaHoc().getGiaTien()
                        : BigDecimal.ZERO;

                goiItems.add(LeTanHocVienGoiItem.builder()
                        .dangKyId(dk.getDangKyId())
                        .khoaHocId(dk.getKhoaHoc() != null ? dk.getKhoaHoc().getKhoaHocId() : null)
                        .tenKhoaHoc(dk.getKhoaHoc() != null ? dk.getKhoaHoc().getTenKhoaHoc() : "—")
                        .loaiKhoaHoc(dk.getKhoaHoc() != null ? dk.getKhoaHoc().getLoaiKhoaHoc() : null)
                        .lopHocId(dk.getLopHoc() != null ? dk.getLopHoc().getLopHocId() : null)
                        .tenLop(dk.getLopHoc() != null ? dk.getLopHoc().getTenLop() : "Gói 1-on-1")
                        .giaTien(giaTien)
                        .soBuoiToiDa(toiDa)
                        .soBuoiDaDung(daDung)
                        .soBuoiConLai(conLai)
                        .ngayHetHan(dk.getNgayHetHan())
                        .trangThaiThanhToan(dk.getTrangThaiThanhToan())
                        .trangThaiDangKy(dk.getTrangThaiDangKy())
                        .build());
            }

            result.add(LeTanHocVienResponse.builder()
                    .hocVienId(hv.getNguoiDungId())
                    .hoTen(hv.getHoTen())
                    .email(hv.getEmail())
                    .soDienThoai(hv.getSoDienThoai())
                    .trangThai(hv.getTrangThai())
                    .ngayTao(hv.getNgayTao())
                    .tongBuoiConLai(totalRemaining)
                    .danhSachGoi(goiItems)
                    .build());
        }

        return result;
    }

    @Transactional
    public LeTanTaoHocVienResponse taoHocVienTaiQuay(LeTanTaoHocVienRequest req) {
        String normalizedEmail = req.getEmail().trim().toLowerCase(Locale.ROOT);
        if (nguoiDungRepository.findByEmailIgnoreCase(normalizedEmail).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email đã tồn tại trong hệ thống");
        }

        VaiTro roleHocVien = vaiTroRepository.findByTenVaiTro("ROLE_HOC_VIEN")
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy vai trò ROLE_HOC_VIEN"));

        String rawPassword = (req.getMatKhauTam() == null || req.getMatKhauTam().isBlank())
                ? generateTempPassword(10)
                : req.getMatKhauTam().trim();

        LocalDateTime now = LocalDateTime.now(ZONE_VN);
        String cleanedPhone = (req.getSoDienThoai() == null || req.getSoDienThoai().isBlank())
                ? null
                : req.getSoDienThoai().trim();

        NguoiDung user = NguoiDung.builder()
                .vaiTro(roleHocVien)
                .hoTen(req.getHoTen().trim())
                .email(normalizedEmail)
                .soDienThoai(cleanedPhone)
                .matKhauHash(passwordEncoder.encode(rawPassword))
                .provider("LOCAL")
                .emailDaXacThuc(true)
                .trangThai(true)
                .ngayTao(now)
                .build();

        NguoiDung savedUser;
        try {
            savedUser = nguoiDungRepository.saveAndFlush(user);
        } catch (DataIntegrityViolationException ex) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email đã tồn tại trong hệ thống");
        }

        HocVienProfile profile = HocVienProfile.builder()
                .nguoiDung(savedUser)
                .dongYChiaSeHLV(false)
                .ngayCapNhat(now)
                .build();
        hocVienProfileRepository.save(profile);

        return LeTanTaoHocVienResponse.builder()
                .hocVienId(savedUser.getNguoiDungId())
                .hoTen(savedUser.getHoTen())
                .email(savedUser.getEmail())
                .soDienThoai(savedUser.getSoDienThoai())
                .vaiTro(roleHocVien.getTenVaiTro())
                .trangThai(savedUser.getTrangThai())
                .ngayTao(savedUser.getNgayTao())
                .matKhauTam(rawPassword)
                .thongDiep("Tạo tài khoản học viên tại quầy thành công")
                .build();
    }

    private String generateTempPassword(int length) {
        SecureRandom random = new SecureRandom();
        StringBuilder sb = new StringBuilder(length);
        for (int i = 0; i < length; i++) {
            int idx = random.nextInt(TEMP_PASSWORD_CHARS.length());
            sb.append(TEMP_PASSWORD_CHARS.charAt(idx));
        }
        return sb.toString();
    }
}