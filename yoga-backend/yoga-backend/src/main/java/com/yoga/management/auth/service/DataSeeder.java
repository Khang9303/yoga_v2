package com.yoga.management.auth.service;

import com.yoga.management.nguoidung.entity.HocVienProfile;
import com.yoga.management.nguoidung.entity.HuanLuyenVien;
import com.yoga.management.nguoidung.entity.NguoiDung;
import com.yoga.management.nguoidung.entity.VaiTro;
import com.yoga.management.nguoidung.repository.HocVienProfileRepository;
import com.yoga.management.nguoidung.repository.HuanLuyenVienRepository;
import com.yoga.management.nguoidung.repository.NguoiDungRepository;
import com.yoga.management.nguoidung.repository.VaiTroRepository;
import java.time.LocalDateTime;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final VaiTroRepository vaiTroRepository;
    private final NguoiDungRepository nguoiDungRepository;
    private final HocVienProfileRepository hocVienProfileRepository;
    private final HuanLuyenVienRepository huanLuyenVienRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.seed.default-password}")
    private String defaultPassword;

    @Override
    @Transactional
    public void run(String... args) {
        seedAccount("ROLE_ADMIN", "Quản trị viên Hệ thống", "admin@yoga.local", "0901000001");
        seedAccount("ROLE_LE_TAN", "Lễ tân Phòng tập", "letan@yoga.local", "0901000002");

        NguoiDung hlvUser = seedAccount("ROLE_HLV", "HLV Nguyễn Minh Anh", "hlv@yoga.local", "0901000003");
        if (hlvUser != null && huanLuyenVienRepository.findByNguoiDung_NguoiDungId(hlvUser.getNguoiDungId()).isEmpty()) {
            huanLuyenVienRepository.save(HuanLuyenVien.builder()
                    .nguoiDung(hlvUser)
                    .chuyenMon("Hatha Yoga & Vinyasa Flow")
                    .soNamKinhNghiem(5)
                    .tieuSu("Chứng chỉ Yoga Alliance RYT-200, chuyên hướng dẫn phục hồi cột sống và hơi thở.")
                    .trangThai(true)
                    .build());
        }

        NguoiDung hvUser = seedAccount("ROLE_HOC_VIEN", "Học viên Trần Thảo Vy", "hocvien@yoga.local", "0901000004");
        if (hvUser != null && !hocVienProfileRepository.existsById(hvUser.getNguoiDungId())) {
            hocVienProfileRepository.save(HocVienProfile.builder()
                    .nguoiDung(hvUser)
                    .mucTieuTapLuyen("Cải thiện độ dẻo dai và giảm căng thẳng")
                    .dongYChiaSeHLV(true)
                    .ngayCapNhat(LocalDateTime.now())
                    .build());
        }
    }

    private NguoiDung seedAccount(String roleName, String hoTen, String email, String sdt) {
        return nguoiDungRepository.findByEmailIgnoreCase(email).orElseGet(() -> {
            VaiTro role = vaiTroRepository.findByTenVaiTro(roleName).orElse(null);
            if (role == null) {
                log.warn("Không tìm thấy vai trò {}, bỏ qua seed tài khoản {}", roleName, email);
                return null;
            }
            NguoiDung created = nguoiDungRepository.save(NguoiDung.builder()
                    .vaiTro(role)
                    .hoTen(hoTen)
                    .email(email)
                    .soDienThoai(sdt)
                    .matKhauHash(passwordEncoder.encode(defaultPassword))
                    .provider("LOCAL")
                    .emailDaXacThuc(true)
                    .trangThai(true)
                    .ngayTao(LocalDateTime.now())
                    .build());
            log.info("Đã khởi tạo tài khoản mẫu: {} ({})", email, roleName);
            return created;
        });
    }
}