package com.yoga.management.hlv.service;

import com.yoga.management.common.exception.ResourceNotFoundException;
import com.yoga.management.hlv.dto.HlvHoSoSucKhoeResponse;
import com.yoga.management.nguoidung.entity.HocVienProfile;
import com.yoga.management.nguoidung.entity.HuanLuyenVien;
import com.yoga.management.nguoidung.entity.NguoiDung;
import com.yoga.management.nguoidung.repository.HocVienProfileRepository;
import com.yoga.management.nguoidung.repository.NguoiDungRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class HlvHoSoSucKhoeService {

    @PersistenceContext
    private EntityManager entityManager;

    private final NguoiDungRepository nguoiDungRepository;
    private final HocVienProfileRepository hocVienProfileRepository;

    @Transactional(readOnly = true)
    public List<HlvHoSoSucKhoeResponse> getDanhSachHoSoDuocChiaSe() {
        NguoiDung currentUser = getCurrentNguoiDung();
        HuanLuyenVien hlv = findHlvByNguoiDungId(currentUser.getNguoiDungId());

        @SuppressWarnings("unchecked")
        List<Object[]> studentRows = entityManager.createNativeQuery("""
                SELECT DISTINCT hv.NguoiDungID, hv.HoTen, hv.Email, hv.SoDienThoai
                FROM DatLich dl
                JOIN BuoiHoc bh ON dl.BuoiHocID = bh.BuoiHocID
                JOIN NguoiDung hv ON dl.HocVienID = hv.NguoiDungID
                WHERE bh.HLVID = :hlvId
                  AND dl.TrangThai <> N'DA_HUY'
                  AND bh.TrangThai <> N'HUY'
                ORDER BY hv.HoTen ASC
                """)
                .setParameter("hlvId", hlv.getHlvId())
                .getResultList();

        List<HlvHoSoSucKhoeResponse> result = new ArrayList<>();
        for (Object[] row : studentRows) {
            Integer hvId = row[0] != null ? ((Number) row[0]).intValue() : null;
            if (hvId == null) {
                continue;
            }
            HlvHoSoSucKhoeResponse dto = buildHealthProfileResponse(
                    hvId,
                    row[1] != null ? row[1].toString() : "—",
                    row[2] != null ? row[2].toString() : "",
                    row[3] != null ? row[3].toString() : null);
            if (dto.isDuocChiaSe()) {
                result.add(dto);
            }
        }
        return result;
    }

    @Transactional(readOnly = true)
    public HlvHoSoSucKhoeResponse getHoSoSucKhoeHocVien(Integer hocVienId) {
        NguoiDung currentUser = getCurrentNguoiDung();
        HuanLuyenVien hlv = findHlvByNguoiDungId(currentUser.getNguoiDungId());

        @SuppressWarnings("unchecked")
        List<Object[]> studentRows = entityManager.createNativeQuery("""
                SELECT NguoiDungID, HoTen, Email, SoDienThoai
                FROM NguoiDung
                WHERE NguoiDungID = :hvId
                """)
                .setParameter("hvId", hocVienId)
                .getResultList();

        if (studentRows.isEmpty()) {
            throw new ResourceNotFoundException("Không tìm thấy học viên #" + hocVienId);
        }

        Long relationCount = ((Number) entityManager.createNativeQuery("""
                SELECT COUNT(dl.DatLichID)
                FROM DatLich dl
                JOIN BuoiHoc bh ON dl.BuoiHocID = bh.BuoiHocID
                WHERE dl.HocVienID = :hvId
                  AND bh.HLVID = :hlvId
                  AND dl.TrangThai <> N'DA_HUY'
                  AND bh.TrangThai <> N'HUY'
                """)
                .setParameter("hvId", hocVienId)
                .setParameter("hlvId", hlv.getHlvId())
                .getSingleResult()).longValue();

        if (relationCount <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Học viên này không nằm trong lịch dạy của bạn");
        }

        Object[] hvRow = studentRows.get(0);
        return buildHealthProfileResponse(
                hocVienId,
                hvRow[1] != null ? hvRow[1].toString() : "—",
                hvRow[2] != null ? hvRow[2].toString() : "",
                hvRow[3] != null ? hvRow[3].toString() : null);
    }

    private HlvHoSoSucKhoeResponse buildHealthProfileResponse(
            Integer hocVienId, String hoTen, String email, String soDienThoai) {

        HocVienProfile profile = hocVienProfileRepository.findById(hocVienId).orElse(null);
        if (profile == null) {
            return HlvHoSoSucKhoeResponse.builder()
                    .hocVienId(hocVienId)
                    .hoTen(hoTen)
                    .email(email)
                    .soDienThoai(soDienThoai)
                    .duocChiaSe(false)
                    .thongDiep("Học viên chưa cập nhật hồ sơ sức khỏe")
                    .build();
        }

        boolean shared = Boolean.TRUE.equals(profile.getDongYChiaSeHLV());
        if (!shared) {
            return HlvHoSoSucKhoeResponse.builder()
                    .hocVienId(hocVienId)
                    .hoTen(hoTen)
                    .email(email)
                    .soDienThoai(soDienThoai)
                    .duocChiaSe(false)
                    .thongDiep("Học viên hiện chưa bật chia sẻ hồ sơ sức khỏe cho huấn luyện viên")
                    .build();
        }

        return HlvHoSoSucKhoeResponse.builder()
                .hocVienId(hocVienId)
                .hoTen(hoTen)
                .email(email)
                .soDienThoai(soDienThoai)
                .duocChiaSe(true)
                .tinhTrangSucKhoe(profile.getTienSuBenhLy())
                .mucTieuTapLuyen(profile.getMucTieuTapLuyen())
                .chanThuongLuuY(profile.getGhiChuChoHLV())
                .ngayCapNhat(profile.getNgayCapNhat())
                .thongDiep("Học viên đã chia sẻ hồ sơ sức khỏe")
                .build();
    }

    private HuanLuyenVien findHlvByNguoiDungId(Integer nguoiDungId) {
        List<HuanLuyenVien> list = entityManager.createQuery("""
                SELECT h FROM HuanLuyenVien h
                WHERE h.nguoiDung.nguoiDungId = :userId
                """, HuanLuyenVien.class)
                .setParameter("userId", nguoiDungId)
                .getResultList();

        if (list.isEmpty()) {
            throw new ResourceNotFoundException(
                    "Không tìm thấy hồ sơ huấn luyện viên cho tài khoản #" + nguoiDungId);
        }
        return list.get(0);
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
}