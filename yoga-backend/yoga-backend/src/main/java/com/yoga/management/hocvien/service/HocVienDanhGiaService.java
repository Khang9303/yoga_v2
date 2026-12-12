package com.yoga.management.hocvien.service;

import com.yoga.management.common.exception.ResourceNotFoundException;
import com.yoga.management.hocvien.dto.HocVienBuoiHocDanhGiaItemResponse;
import com.yoga.management.hocvien.dto.HocVienDanhGiaRequest;
import com.yoga.management.hocvien.dto.HocVienDanhGiaResponse;
import com.yoga.management.hocvien.dto.HocVienKhoaHocDanhGiaItemResponse;
import com.yoga.management.nguoidung.entity.NguoiDung;
import com.yoga.management.nguoidung.repository.NguoiDungRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.time.ZoneId;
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
public class HocVienDanhGiaService {

    private static final ZoneId VIETNAM_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    @PersistenceContext
    private EntityManager entityManager;

    private final NguoiDungRepository nguoiDungRepository;

    @Transactional(readOnly = true)
    public List<HocVienDanhGiaResponse> getDanhGiaCuaToi() {
        NguoiDung currentUser = getCurrentNguoiDung();

        @SuppressWarnings("unchecked")
        List<Object[]> rows = entityManager.createNativeQuery("""
                SELECT
                    dg.DanhGiaID,
                    dg.BuoiHocID,
                    bh.TenBuoiHoc,
                    bh.NgayHoc,
                    ndHlv.HoTen AS TenHlv,
                    dg.KhoaHocID,
                    kh.TenKhoaHoc,
                    dg.SoSao,
                    dg.NhanXet,
                    dg.NgayDanhGia
                FROM DanhGia dg
                LEFT JOIN BuoiHoc bh ON dg.BuoiHocID = bh.BuoiHocID
                LEFT JOIN HuanLuyenVien hlv ON bh.HLVID = hlv.HLVID
                LEFT JOIN NguoiDung ndHlv ON hlv.NguoiDungID = ndHlv.NguoiDungID
                LEFT JOIN KhoaHoc kh ON dg.KhoaHocID = kh.KhoaHocID
                WHERE dg.HocVienID = :hocVienId
                ORDER BY dg.NgayDanhGia DESC, dg.DanhGiaID DESC
                """)
                .setParameter("hocVienId", currentUser.getNguoiDungId())
                .getResultList();

        List<HocVienDanhGiaResponse> result = new ArrayList<>();
        for (Object[] r : rows) {
            result.add(HocVienDanhGiaResponse.builder()
                    .danhGiaId(toInt(r[0]))
                    .buoiHocId(toInt(r[1]))
                    .tenBuoiHoc(r[2] != null ? r[2].toString() : null)
                    .ngayHoc(r[3] != null ? r[3].toString() : null)
                    .tenHlv(r[4] != null ? r[4].toString() : null)
                    .khoaHocId(toInt(r[5]))
                    .tenKhoaHoc(r[6] != null ? r[6].toString() : null)
                    .soSao(toInt(r[7]))
                    .nhanXet(r[8] != null ? r[8].toString() : null)
                    .ngayDanhGia(toLocalDateTime(r[9]))
                    .build());
        }
        return result;
    }

    @Transactional(readOnly = true)
    public List<HocVienBuoiHocDanhGiaItemResponse> getBuoiHocDuDieuKienDanhGia() {
        NguoiDung currentUser = getCurrentNguoiDung();

        @SuppressWarnings("unchecked")
        List<Object[]> rows = entityManager.createNativeQuery("""
                SELECT
                    dd.DiemDanhID,
                    bh.BuoiHocID,
                    bh.TenBuoiHoc,
                    bh.NgayHoc,
                    bh.GioBatDau,
                    bh.GioKetThuc,
                    bh.LoaiLich,
                    COALESCE(lh.KhoaHocID, dk.KhoaHocID) AS KhoaHocID,
                    kh.TenKhoaHoc,
                    lh.TenLop,
                    pt.TenPhong,
                    hlv.HLVID,
                    ndHlv.HoTen AS TenHlv
                FROM DiemDanh dd
                JOIN BuoiHoc bh ON dd.BuoiHocID = bh.BuoiHocID
                LEFT JOIN LopHoc lh ON bh.LopHocID = lh.LopHocID
                LEFT JOIN DangKyHoc dk ON dd.DangKyID = dk.DangKyID
                LEFT JOIN KhoaHoc kh ON kh.KhoaHocID = COALESCE(lh.KhoaHocID, dk.KhoaHocID)
                LEFT JOIN PhongTap pt ON bh.PhongID = pt.PhongID
                LEFT JOIN HuanLuyenVien hlv ON COALESCE(bh.HLVID, lh.HLVID) = hlv.HLVID
                LEFT JOIN NguoiDung ndHlv ON hlv.NguoiDungID = ndHlv.NguoiDungID
                WHERE dd.HocVienID = :hocVienId
                  AND dd.TrangThai = N'CO_MAT'
                ORDER BY bh.NgayHoc DESC, bh.GioBatDau DESC, dd.DiemDanhID DESC
                """)
                .setParameter("hocVienId", currentUser.getNguoiDungId())
                .getResultList();

        List<HocVienBuoiHocDanhGiaItemResponse> result = new ArrayList<>();
        for (Object[] r : rows) {
            result.add(HocVienBuoiHocDanhGiaItemResponse.builder()
                    .diemDanhId(toInt(r[0]))
                    .buoiHocId(toInt(r[1]))
                    .tenBuoiHoc(r[2] != null ? r[2].toString() : null)
                    .ngayHoc(r[3] != null ? r[3].toString() : null)
                    .gioBatDau(r[4] != null ? r[4].toString() : null)
                    .gioKetThuc(r[5] != null ? r[5].toString() : null)
                    .loaiLich(r[6] != null ? r[6].toString() : null)
                    .khoaHocId(toInt(r[7]))
                    .tenKhoaHoc(r[8] != null ? r[8].toString() : null)
                    .tenLop(r[9] != null ? r[9].toString() : null)
                    .tenPhong(r[10] != null ? r[10].toString() : null)
                    .hlvId(toInt(r[11]))
                    .tenHlv(r[12] != null ? r[12].toString() : null)
                    .build());
        }
        return result;
    }

    @Transactional(readOnly = true)
    public List<HocVienKhoaHocDanhGiaItemResponse> getKhoaHocDuDieuKienDanhGia() {
        NguoiDung currentUser = getCurrentNguoiDung();

        @SuppressWarnings("unchecked")
        List<Object[]> rows = entityManager.createNativeQuery("""
                WITH AttendedCourses AS (
                    SELECT DISTINCT
                        COALESCE(lh.KhoaHocID, dk.KhoaHocID) AS KhoaHocID,
                        dd.BuoiHocID
                    FROM DiemDanh dd
                    JOIN BuoiHoc bh ON dd.BuoiHocID = bh.BuoiHocID
                    LEFT JOIN LopHoc lh ON bh.LopHocID = lh.LopHocID
                    LEFT JOIN DangKyHoc dk ON dd.DangKyID = dk.DangKyID
                    WHERE dd.HocVienID = :hocVienId
                      AND dd.TrangThai = N'CO_MAT'
                      AND COALESCE(lh.KhoaHocID, dk.KhoaHocID) IS NOT NULL
                )
                SELECT
                    kh.KhoaHocID,
                    kh.TenKhoaHoc,
                    kh.LoaiKhoaHoc,
                    COUNT(DISTINCT ac.BuoiHocID) AS SoBuoiCoMat
                FROM AttendedCourses ac
                JOIN KhoaHoc kh ON ac.KhoaHocID = kh.KhoaHocID
                GROUP BY kh.KhoaHocID, kh.TenKhoaHoc, kh.LoaiKhoaHoc
                ORDER BY kh.KhoaHocID DESC
                """)
                .setParameter("hocVienId", currentUser.getNguoiDungId())
                .getResultList();

        List<HocVienKhoaHocDanhGiaItemResponse> result = new ArrayList<>();
        for (Object[] r : rows) {
            result.add(HocVienKhoaHocDanhGiaItemResponse.builder()
                    .khoaHocId(toInt(r[0]))
                    .tenKhoaHoc(r[1] != null ? r[1].toString() : null)
                    .capDo(null)
                    .hinhThuc(r[2] != null ? r[2].toString() : null)
                    .soBuoiCoMat(toInt(r[3]) != null ? toInt(r[3]) : 0)
                    .build());
        }
        return result;
    }

    @Transactional
    public HocVienDanhGiaResponse taoDanhGia(HocVienDanhGiaRequest request) {
        NguoiDung currentUser = getCurrentNguoiDung();
        Integer hocVienId = currentUser.getNguoiDungId();

        Integer buoiHocId = request.getBuoiHocId();
        Integer khoaHocId = request.getKhoaHocId();

        boolean hasBuoi = buoiHocId != null;
        boolean hasKhoa = khoaHocId != null;
        if (hasBuoi == hasKhoa) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Chỉ được chọn đánh giá một buổi học (buoiHocId) hoặc một khóa học (khoaHocId)");
        }

        String cleanComment = (request.getNhanXet() == null || request.getNhanXet().isBlank())
                ? null
                : request.getNhanXet().trim();
        LocalDateTime now = LocalDateTime.now(VIETNAM_ZONE);

        if (hasBuoi) {
            List<?> sessionExists = entityManager.createNativeQuery("""
                    SELECT TOP 1 BuoiHocID
                    FROM BuoiHoc
                    WHERE BuoiHocID = :buoiHocId
                    """)
                    .setParameter("buoiHocId", buoiHocId)
                    .getResultList();

            if (sessionExists.isEmpty()) {
                throw new ResourceNotFoundException("Không tìm thấy buổi học #" + buoiHocId);
            }

            List<?> attendedRows = entityManager.createNativeQuery("""
                    SELECT TOP 1 DiemDanhID
                    FROM DiemDanh
                    WHERE BuoiHocID = :buoiHocId
                      AND HocVienID = :hocVienId
                      AND TrangThai = N'CO_MAT'
                    """)
                    .setParameter("buoiHocId", buoiHocId)
                    .setParameter("hocVienId", hocVienId)
                    .getResultList();

            if (attendedRows.isEmpty()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Bạn chỉ có thể đánh giá buổi học sau khi đã được điểm danh CÓ MẶT");
            }

            List<?> dupRows = entityManager.createNativeQuery("""
                    SELECT TOP 1 DanhGiaID
                    FROM DanhGia
                    WHERE HocVienID = :hocVienId
                      AND BuoiHocID = :buoiHocId
                    """)
                    .setParameter("hocVienId", hocVienId)
                    .setParameter("buoiHocId", buoiHocId)
                    .getResultList();

            if (!dupRows.isEmpty()) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT, "Bạn đã đánh giá buổi học này rồi");
            }

            entityManager.createNativeQuery("""
                    INSERT INTO DanhGia (HocVienID, BuoiHocID, KhoaHocID, SoSao, NhanXet, NgayDanhGia)
                    VALUES (:hocVienId, :buoiHocId, NULL, :soSao, :nhanXet, :ngayDanhGia)
                    """)
                    .setParameter("hocVienId", hocVienId)
                    .setParameter("buoiHocId", buoiHocId)
                    .setParameter("soSao", request.getSoSao())
                    .setParameter("nhanXet", cleanComment)
                    .setParameter("ngayDanhGia", Timestamp.valueOf(now))
                    .executeUpdate();

            @SuppressWarnings("unchecked")
            List<Object[]> createdRows = entityManager.createNativeQuery("""
                    SELECT TOP 1
                        dg.DanhGiaID,
                        bh.TenBuoiHoc,
                        bh.NgayHoc,
                        ndHlv.HoTen
                    FROM DanhGia dg
                    JOIN BuoiHoc bh ON dg.BuoiHocID = bh.BuoiHocID
                    JOIN HuanLuyenVien hlv ON bh.HLVID = hlv.HLVID
                    JOIN NguoiDung ndHlv ON hlv.NguoiDungID = ndHlv.NguoiDungID
                    WHERE dg.HocVienID = :hocVienId
                      AND dg.BuoiHocID = :buoiHocId
                    """)
                    .setParameter("hocVienId", hocVienId)
                    .setParameter("buoiHocId", buoiHocId)
                    .getResultList();

            Object[] cr = createdRows.get(0);
            return HocVienDanhGiaResponse.builder()
                    .danhGiaId(toInt(cr[0]))
                    .buoiHocId(buoiHocId)
                    .tenBuoiHoc(cr[1] != null ? cr[1].toString() : null)
                    .ngayHoc(cr[2] != null ? cr[2].toString() : null)
                    .tenHlv(cr[3] != null ? cr[3].toString() : null)
                    .soSao(request.getSoSao())
                    .nhanXet(cleanComment)
                    .ngayDanhGia(now)
                    .build();
        } else {
            List<?> courseRows = entityManager.createNativeQuery("""
                    SELECT TOP 1 TenKhoaHoc
                    FROM KhoaHoc
                    WHERE KhoaHocID = :khoaHocId
                    """)
                    .setParameter("khoaHocId", khoaHocId)
                    .getResultList();

            if (courseRows.isEmpty()) {
                throw new ResourceNotFoundException("Không tìm thấy khóa học #" + khoaHocId);
            }
            String tenKhoaHoc = courseRows.get(0) != null ? courseRows.get(0).toString() : null;

            List<?> attendedCourseRows = entityManager.createNativeQuery("""
                    SELECT TOP 1 dd.DiemDanhID
                    FROM DiemDanh dd
                    JOIN BuoiHoc bh ON dd.BuoiHocID = bh.BuoiHocID
                    LEFT JOIN LopHoc lh ON bh.LopHocID = lh.LopHocID
                    LEFT JOIN DangKyHoc dk ON dd.DangKyID = dk.DangKyID
                    WHERE dd.HocVienID = :hocVienId
                      AND dd.TrangThai = N'CO_MAT'
                      AND COALESCE(lh.KhoaHocID, dk.KhoaHocID) = :khoaHocId
                    """)
                    .setParameter("hocVienId", hocVienId)
                    .setParameter("khoaHocId", khoaHocId)
                    .getResultList();

            if (attendedCourseRows.isEmpty()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Bạn cần tham gia và được điểm danh CÓ MẶT ít nhất 1 buổi của khóa học này trước khi đánh giá");
            }

            List<?> dupCourseRows = entityManager.createNativeQuery("""
                    SELECT TOP 1 DanhGiaID
                    FROM DanhGia
                    WHERE HocVienID = :hocVienId
                      AND KhoaHocID = :khoaHocId
                    """)
                    .setParameter("hocVienId", hocVienId)
                    .setParameter("khoaHocId", khoaHocId)
                    .getResultList();

            if (!dupCourseRows.isEmpty()) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT, "Bạn đã đánh giá khóa học này rồi");
            }

            entityManager.createNativeQuery("""
                    INSERT INTO DanhGia (HocVienID, BuoiHocID, KhoaHocID, SoSao, NhanXet, NgayDanhGia)
                    VALUES (:hocVienId, NULL, :khoaHocId, :soSao, :nhanXet, :ngayDanhGia)
                    """)
                    .setParameter("hocVienId", hocVienId)
                    .setParameter("khoaHocId", khoaHocId)
                    .setParameter("soSao", request.getSoSao())
                    .setParameter("nhanXet", cleanComment)
                    .setParameter("ngayDanhGia", Timestamp.valueOf(now))
                    .executeUpdate();

            List<?> idRows = entityManager.createNativeQuery("""
                    SELECT TOP 1 DanhGiaID
                    FROM DanhGia
                    WHERE HocVienID = :hocVienId AND KhoaHocID = :khoaHocId
                    """)
                    .setParameter("hocVienId", hocVienId)
                    .setParameter("khoaHocId", khoaHocId)
                    .getResultList();

            return HocVienDanhGiaResponse.builder()
                    .danhGiaId(idRows.isEmpty() ? null : toInt(idRows.get(0)))
                    .khoaHocId(khoaHocId)
                    .tenKhoaHoc(tenKhoaHoc)
                    .soSao(request.getSoSao())
                    .nhanXet(cleanComment)
                    .ngayDanhGia(now)
                    .build();
        }
    }

    private Integer toInt(Object raw) {
        if (raw == null) {
            return null;
        }
        if (raw instanceof Number n) {
            return n.intValue();
        }
        try {
            return Integer.valueOf(raw.toString().trim());
        } catch (Exception ex) {
            return null;
        }
    }

    private LocalDateTime toLocalDateTime(Object raw) {
        if (raw == null) {
            return null;
        }
        if (raw instanceof LocalDateTime ldt) {
            return ldt;
        }
        if (raw instanceof Timestamp ts) {
            return ts.toLocalDateTime();
        }
        return null;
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