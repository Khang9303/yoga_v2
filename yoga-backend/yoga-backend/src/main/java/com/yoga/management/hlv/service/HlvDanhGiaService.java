package com.yoga.management.hlv.service;

import com.yoga.management.common.exception.ResourceNotFoundException;
import com.yoga.management.hlv.dto.HlvDanhGiaItemResponse;
import com.yoga.management.hlv.dto.HlvDanhGiaTongQuanResponse;
import com.yoga.management.nguoidung.entity.HuanLuyenVien;
import com.yoga.management.nguoidung.entity.NguoiDung;
import com.yoga.management.nguoidung.repository.NguoiDungRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.sql.Timestamp;
import java.time.LocalDateTime;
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
public class HlvDanhGiaService {

    @PersistenceContext
    private EntityManager entityManager;

    private final NguoiDungRepository nguoiDungRepository;

    @Transactional(readOnly = true)
    public HlvDanhGiaTongQuanResponse getDanhGiaCuaToi(Integer soSao) {
        NguoiDung currentUser = getCurrentNguoiDung();
        HuanLuyenVien hlv = findHlvByNguoiDungId(currentUser.getNguoiDungId());

        StringBuilder sql = new StringBuilder("""
                SELECT
                    dg.DanhGiaID,
                    CASE WHEN dg.BuoiHocID IS NOT NULL THEN 'BUOI_HOC' ELSE 'KHOA_HOC' END AS LoaiDanhGia,
                    bh.BuoiHocID,
                    bh.TenBuoiHoc,
                    bh.NgayHoc,
                    bh.GioBatDau,
                    bh.GioKetThuc,
                    bh.LoaiLich,
                    COALESCE(lhSession.TenLop, lhAttPkg.TenLop) AS TenLop,
                    ptSession.TenPhong,
                    COALESCE(dg.KhoaHocID, lhSession.KhoaHocID, attPkg.KhoaHocID) AS KhoaHocID,
                    khResolved.TenKhoaHoc,
                    COALESCE(khResolved.LoaiKhoaHoc, bh.LoaiLich) AS LoaiKhoaHoc,
                    khResolved.TongSoBuoi,
                    khResolved.GiaTien,
                    attPkg.DangKyID,
                    attStats.ChiTietCacBuoiHoc,
                    attStats.SoBuoiDaThamGia,
                    hv.NguoiDungID,
                    hv.HoTen,
                    hv.Email,
                    hv.SoDienThoai,
                    dg.SoSao,
                    dg.NhanXet,
                    dg.NgayDanhGia
                FROM DanhGia dg
                LEFT JOIN BuoiHoc bh ON dg.BuoiHocID = bh.BuoiHocID
                LEFT JOIN LopHoc lhSession ON bh.LopHocID = lhSession.LopHocID
                LEFT JOIN PhongTap ptSession ON bh.PhongID = ptSession.PhongID
                OUTER APPLY (
                    SELECT TOP 1
                        dk.DangKyID,
                        dk.KhoaHocID,
                        dk.LopHocID
                    FROM DiemDanh ddPkg
                    JOIN BuoiHoc bhPkg ON ddPkg.BuoiHocID = bhPkg.BuoiHocID
                    LEFT JOIN LopHoc lhPkg ON bhPkg.LopHocID = lhPkg.LopHocID
                    LEFT JOIN DangKyHoc dk ON ddPkg.DangKyID = dk.DangKyID
                    WHERE ddPkg.HocVienID = dg.HocVienID
                      AND ddPkg.TrangThai = N'CO_MAT'
                      AND COALESCE(bhPkg.HLVID, lhPkg.HLVID) = :hlvId
                      AND (
                          (dg.KhoaHocID IS NOT NULL AND COALESCE(dk.KhoaHocID, lhPkg.KhoaHocID) = dg.KhoaHocID)
                          OR (dg.BuoiHocID IS NOT NULL AND ddPkg.BuoiHocID = dg.BuoiHocID)
                      )
                    ORDER BY bhPkg.NgayHoc DESC, bhPkg.GioBatDau DESC, ddPkg.DiemDanhID DESC
                ) attPkg
                LEFT JOIN LopHoc lhAttPkg ON attPkg.LopHocID = lhAttPkg.LopHocID
                LEFT JOIN KhoaHoc khResolved
                    ON khResolved.KhoaHocID = COALESCE(dg.KhoaHocID, lhSession.KhoaHocID, attPkg.KhoaHocID)
                OUTER APPLY (
                    SELECT
                        STRING_AGG(
                            CONCAT(
                                CONVERT(VARCHAR(10), bhAtt.NgayHoc, 23),
                                ' (',
                                CONVERT(VARCHAR(5), bhAtt.GioBatDau, 108),
                                '-',
                                CONVERT(VARCHAR(5), bhAtt.GioKetThuc, 108),
                                ')'
                            ),
                            ', '
                        ) WITHIN GROUP (ORDER BY bhAtt.NgayHoc ASC, bhAtt.GioBatDau ASC) AS ChiTietCacBuoiHoc,
                        COUNT(DISTINCT ddAtt.BuoiHocID) AS SoBuoiDaThamGia
                    FROM DiemDanh ddAtt
                    JOIN BuoiHoc bhAtt ON ddAtt.BuoiHocID = bhAtt.BuoiHocID
                    LEFT JOIN LopHoc lhAtt ON bhAtt.LopHocID = lhAtt.LopHocID
                    LEFT JOIN DangKyHoc dkAtt ON ddAtt.DangKyID = dkAtt.DangKyID
                    WHERE ddAtt.HocVienID = dg.HocVienID
                      AND ddAtt.TrangThai = N'CO_MAT'
                      AND COALESCE(bhAtt.HLVID, lhAtt.HLVID) = :hlvId
                      AND (
                          (dg.KhoaHocID IS NOT NULL AND COALESCE(dkAtt.KhoaHocID, lhAtt.KhoaHocID) = dg.KhoaHocID)
                          OR (dg.BuoiHocID IS NOT NULL AND ddAtt.BuoiHocID = dg.BuoiHocID)
                      )
                ) attStats
                JOIN NguoiDung hv ON dg.HocVienID = hv.NguoiDungID
                WHERE (
                    (
                        dg.BuoiHocID IS NOT NULL
                        AND COALESCE(bh.HLVID, lhSession.HLVID) = :hlvId
                    )
                    OR
                    (
                        dg.BuoiHocID IS NULL
                        AND dg.KhoaHocID IS NOT NULL
                        AND EXISTS (
                            SELECT 1
                            FROM DiemDanh ddHlv
                            JOIN BuoiHoc bhHlv ON ddHlv.BuoiHocID = bhHlv.BuoiHocID
                            LEFT JOIN LopHoc lhHlv ON bhHlv.LopHocID = lhHlv.LopHocID
                            LEFT JOIN DangKyHoc dkHlv ON ddHlv.DangKyID = dkHlv.DangKyID
                            WHERE ddHlv.HocVienID = dg.HocVienID
                              AND ddHlv.TrangThai = N'CO_MAT'
                              AND COALESCE(bhHlv.HLVID, lhHlv.HLVID) = :hlvId
                              AND COALESCE(dkHlv.KhoaHocID, lhHlv.KhoaHocID) = dg.KhoaHocID
                        )
                    )
                )
                """);

        if (soSao != null) {
            if (soSao < 1 || soSao > 5) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Số sao lọc phải nằm trong khoảng từ 1 đến 5");
            }
            sql.append(" AND dg.SoSao = :soSao ");
        }

        sql.append(" ORDER BY dg.NgayDanhGia DESC, dg.DanhGiaID DESC");

        var query = entityManager.createNativeQuery(sql.toString())
                .setParameter("hlvId", hlv.getHlvId());
        if (soSao != null) {
            query.setParameter("soSao", soSao);
        }

        @SuppressWarnings("unchecked")
        List<Object[]> rows = query.getResultList();

        List<HlvDanhGiaItemResponse> items = new ArrayList<>();
        long sumStars = 0;

        for (Object[] r : rows) {
            Integer stars = toInt(r[22]);
            int starVal = stars != null ? stars : 0;
            sumStars += starVal;

            String loaiDanhGia = r[1] != null ? r[1].toString() : "BUOI_HOC";
            String loaiLich = r[7] != null ? r[7].toString() : ("KHOA_HOC".equals(loaiDanhGia) ? "KHOA_HOC" : null);

            items.add(HlvDanhGiaItemResponse.builder()
                    .danhGiaId(toInt(r[0]))
                    .loaiDanhGia(loaiDanhGia)
                    .buoiHocId(toInt(r[2]))
                    .tenBuoiHoc(r[3] != null ? r[3].toString() : null)
                    .ngayHoc(toDateOrDateTimeString(r[4]))
                    .gioBatDau(r[5] != null ? r[5].toString() : null)
                    .gioKetThuc(r[6] != null ? r[6].toString() : null)
                    .loaiLich(loaiLich)
                    .tenLop(r[8] != null ? r[8].toString() : null)
                    .tenPhong(r[9] != null ? r[9].toString() : null)
                    .khoaHocId(toInt(r[10]))
                    .tenKhoaHoc(r[11] != null ? r[11].toString() : null)
                    .loaiKhoaHoc(r[12] != null ? r[12].toString() : null)
                    .tongSoBuoi(toInt(r[13]))
                    .giaTien(toBigDecimal(r[14]))
                    .dangKyId(toInt(r[15]))
                    .chiTietCacBuoiHoc(r[16] != null ? r[16].toString() : null)
                    .soBuoiDaThamGia(toInt(r[17]))
                    .hocVienId(toInt(r[18]))
                    .tenHocVien(r[19] != null ? r[19].toString() : "Học viên")
                    .emailHocVien(r[20] != null ? r[20].toString() : null)
                    .soDienThoaiHocVien(r[21] != null ? r[21].toString() : null)
                    .soSao(stars)
                    .nhanXet(r[23] != null ? r[23].toString() : null)
                    .ngayDanhGia(toLocalDateTime(r[24]))
                    .build());
        }

        long count = items.size();
        double avg = 0.0;
        if (count > 0) {
            avg = BigDecimal.valueOf((double) sumStars / count)
                    .setScale(1, RoundingMode.HALF_UP)
                    .doubleValue();
        }

        return HlvDanhGiaTongQuanResponse.builder()
                .hlvId(hlv.getHlvId())
                .diemTrungBinh(avg)
                .tongSoDanhGia(count)
                .danhSach(items)
                .build();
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

    private BigDecimal toBigDecimal(Object raw) {
        if (raw == null) {
            return null;
        }
        if (raw instanceof BigDecimal bd) {
            return bd;
        }
        if (raw instanceof Number n) {
            return BigDecimal.valueOf(n.doubleValue());
        }
        try {
            return new BigDecimal(raw.toString().trim());
        } catch (Exception ex) {
            return null;
        }
    }

    private String toDateOrDateTimeString(Object raw) {
        if (raw == null) {
            return null;
        }
        return raw.toString();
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