package com.yoga.management.hlv.service;

import com.yoga.management.common.exception.ResourceNotFoundException;
import com.yoga.management.hlv.dto.HlvDiemDanhRequest;
import com.yoga.management.hlv.dto.HlvDiemDanhResponse;
import com.yoga.management.nguoidung.entity.HuanLuyenVien;
import com.yoga.management.nguoidung.entity.NguoiDung;
import com.yoga.management.nguoidung.repository.NguoiDungRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class HlvDiemDanhService {

    private static final ZoneId VIETNAM_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final Set<String> VALID_ATTENDANCE_STATUS =
            Set.of("CO_MAT", "VANG_CO_PHEP", "VANG_KHONG_PHEP");
    private static final Set<String> VALID_SESSION_STATUS =
            Set.of("SAP_TOI", "DANG_HOAT_DONG", "HOAN_THANH");

    @PersistenceContext
    private EntityManager entityManager;

    private final NguoiDungRepository nguoiDungRepository;

    @Transactional
    public HlvDiemDanhResponse taoDiemDanh(Integer buoiHocId, HlvDiemDanhRequest request) {
        return luuDiemDanh(buoiHocId, request, false);
    }

    @Transactional
    public HlvDiemDanhResponse capNhatDiemDanh(Integer buoiHocId, HlvDiemDanhRequest request) {
        return luuDiemDanh(buoiHocId, request, true);
    }

    private HlvDiemDanhResponse luuDiemDanh(
            Integer buoiHocId, HlvDiemDanhRequest request, boolean isUpdate) {

        NguoiDung currentUser = getCurrentNguoiDung();
        HuanLuyenVien hlv = findHlvByNguoiDungId(currentUser.getNguoiDungId());

        String newStatus = request.getTrangThai().trim().toUpperCase();
        if (!VALID_ATTENDANCE_STATUS.contains(newStatus)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Trạng thái điểm danh không hợp lệ (chỉ nhận CO_MAT, VANG_CO_PHEP, VANG_KHONG_PHEP)");
        }

        // 1. Kiểm tra buổi học tồn tại, không bị hủy và thuộc HLV đang đăng nhập
        @SuppressWarnings("unchecked")
        List<Object[]> sessionRows = entityManager.createNativeQuery("""
                SELECT BuoiHocID, HLVID, TrangThai
                FROM BuoiHoc
                WHERE BuoiHocID = :buoiHocId
                """)
                .setParameter("buoiHocId", buoiHocId)
                .getResultList();

        if (sessionRows.isEmpty()) {
            throw new ResourceNotFoundException("Không tìm thấy buổi học #" + buoiHocId);
        }

        Object[] session = sessionRows.get(0);
        Integer sessionHlvId = toInt(session[1]);
        String sessionStatus = session[2] != null ? session[2].toString() : "SAP_TOI";

        if (sessionHlvId == null || !sessionHlvId.equals(hlv.getHlvId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Bạn không có quyền điểm danh cho buổi học này");
        }
        if ("HUY".equalsIgnoreCase(sessionStatus)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Không thể điểm danh cho buổi học đã hủy");
        }

        // 2. Kiểm tra học viên có đặt lịch (DA_DAT) ở buổi học này và lấy DangKyID
        List<?> bookingRows = entityManager.createNativeQuery("""
                SELECT TOP 1 DangKyID
                FROM DatLich
                WHERE BuoiHocID = :buoiHocId
                  AND HocVienID = :hocVienId
                  AND TrangThai = N'DA_DAT'
                """)
                .setParameter("buoiHocId", buoiHocId)
                .setParameter("hocVienId", request.getHocVienId())
                .getResultList();

        if (bookingRows.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Học viên #" + request.getHocVienId() + " không có lịch đặt hợp lệ ở buổi học này");
        }
        Integer dangKyId = toInt(bookingRows.get(0));
        if (dangKyId == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Không xác định được gói đăng ký của học viên");
        }

        // 3. Kiểm tra bản ghi DiemDanh hiện có
        @SuppressWarnings("unchecked")
        List<Object[]> existingRows = entityManager.createNativeQuery("""
                SELECT TOP 1 DiemDanhID, TrangThai, TruBuoi
                FROM DiemDanh
                WHERE BuoiHocID = :buoiHocId
                  AND HocVienID = :hocVienId
                """)
                .setParameter("buoiHocId", buoiHocId)
                .setParameter("hocVienId", request.getHocVienId())
                .getResultList();

        boolean shouldDeductTarget = !"VANG_CO_PHEP".equals(newStatus);
        String cleanNote = (request.getGhiChu() == null || request.getGhiChu().isBlank())
                ? null
                : request.getGhiChu().trim();
        LocalDateTime now = LocalDateTime.now(VIETNAM_ZONE);

        Integer diemDanhId;
        boolean finalTruBuoi;

        if (!isUpdate) {
            if (!existingRows.isEmpty()) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Buổi học này đã được điểm danh cho học viên; hãy dùng chức năng cập nhật");
            }

            if (shouldDeductTarget) {
                int updated = entityManager.createNativeQuery("""
                        UPDATE DangKyHoc
                        SET SoBuoiDaDung = SoBuoiDaDung + 1
                        WHERE DangKyID = :dangKyId
                          AND SoBuoiDaDung < SoBuoiToiDa
                        """)
                        .setParameter("dangKyId", dangKyId)
                        .executeUpdate();

                if (updated == 0) {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT, "Gói đăng ký của học viên đã hết buổi sử dụng");
                }
                finalTruBuoi = true;
            } else {
                finalTruBuoi = false;
            }

            entityManager.createNativeQuery("""
                    INSERT INTO DiemDanh (
                        BuoiHocID, HocVienID, DangKyID, TrangThai, TruBuoi,
                        GhiChu, NguoiDiemDanhID, ThoiGianDiemDanh
                    )
                    VALUES (
                        :buoiHocId, :hocVienId, :dangKyId, :trangThai, :truBuoi,
                        :ghiChu, :nguoiDdId, :thoiGianDd
                    )
                    """)
                    .setParameter("buoiHocId", buoiHocId)
                    .setParameter("hocVienId", request.getHocVienId())
                    .setParameter("dangKyId", dangKyId)
                    .setParameter("trangThai", newStatus)
                    .setParameter("truBuoi", finalTruBuoi ? 1 : 0)
                    .setParameter("ghiChu", cleanNote)
                    .setParameter("nguoiDdId", currentUser.getNguoiDungId())
                    .setParameter("thoiGianDd", Timestamp.valueOf(now))
                    .executeUpdate();

            List<?> idRows = entityManager.createNativeQuery("""
                    SELECT TOP 1 DiemDanhID
                    FROM DiemDanh
                    WHERE BuoiHocID = :buoiHocId AND HocVienID = :hocVienId
                    """)
                    .setParameter("buoiHocId", buoiHocId)
                    .setParameter("hocVienId", request.getHocVienId())
                    .getResultList();
            diemDanhId = idRows.isEmpty() ? null : toInt(idRows.get(0));
        } else {
            if (existingRows.isEmpty()) {
                throw new ResourceNotFoundException(
                        "Chưa có bản ghi điểm danh để cập nhật cho học viên #" + request.getHocVienId());
            }

            Object[] oldRow = existingRows.get(0);
            diemDanhId = toInt(oldRow[0]);
            boolean oldTruBuoi = toBoolean(oldRow[2]);

            if (!oldTruBuoi && shouldDeductTarget) {
                int updated = entityManager.createNativeQuery("""
                        UPDATE DangKyHoc
                        SET SoBuoiDaDung = SoBuoiDaDung + 1
                        WHERE DangKyID = :dangKyId
                          AND SoBuoiDaDung < SoBuoiToiDa
                        """)
                        .setParameter("dangKyId", dangKyId)
                        .executeUpdate();

                if (updated == 0) {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT, "Gói đăng ký của học viên đã hết buổi sử dụng");
                }
                finalTruBuoi = true;
            } else if (oldTruBuoi && !shouldDeductTarget) {
                entityManager.createNativeQuery("""
                        UPDATE DangKyHoc
                        SET SoBuoiDaDung = CASE WHEN SoBuoiDaDung > 0 THEN SoBuoiDaDung - 1 ELSE 0 END
                        WHERE DangKyID = :dangKyId
                        """)
                        .setParameter("dangKyId", dangKyId)
                        .executeUpdate();
                finalTruBuoi = false;
            } else {
                finalTruBuoi = oldTruBuoi;
            }

            entityManager.createNativeQuery("""
                    UPDATE DiemDanh
                    SET TrangThai = :trangThai,
                        TruBuoi = :truBuoi,
                        GhiChu = :ghiChu,
                        NguoiDiemDanhID = :nguoiDdId,
                        ThoiGianDiemDanh = :thoiGianDd
                    WHERE DiemDanhID = :diemDanhId
                    """)
                    .setParameter("trangThai", newStatus)
                    .setParameter("truBuoi", finalTruBuoi ? 1 : 0)
                    .setParameter("ghiChu", cleanNote)
                    .setParameter("nguoiDdId", currentUser.getNguoiDungId())
                    .setParameter("thoiGianDd", Timestamp.valueOf(now))
                    .setParameter("diemDanhId", diemDanhId)
                    .executeUpdate();
        }

        // 4. Cập nhật trạng thái BuoiHoc nếu được yêu cầu hoặc đang SAP_TOI
        String targetSessionStatus = sessionStatus;
        if (request.getTrangThaiBuoiHoc() != null && !request.getTrangThaiBuoiHoc().isBlank()) {
            String reqSessionStatus = request.getTrangThaiBuoiHoc().trim().toUpperCase();
            if (!VALID_SESSION_STATUS.contains(reqSessionStatus)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Trạng thái buổi học không hợp lệ (SAP_TOI, DANG_HOAT_DONG, HOAN_THANH)");
            }
            entityManager.createNativeQuery("""
                    UPDATE BuoiHoc
                    SET TrangThai = :status
                    WHERE BuoiHocID = :buoiHocId
                    """)
                    .setParameter("status", reqSessionStatus)
                    .setParameter("buoiHocId", buoiHocId)
                    .executeUpdate();
            targetSessionStatus = reqSessionStatus;
        } else if ("SAP_TOI".equalsIgnoreCase(sessionStatus)) {
            entityManager.createNativeQuery("""
                    UPDATE BuoiHoc
                    SET TrangThai = N'DANG_HOAT_DONG'
                    WHERE BuoiHocID = :buoiHocId
                    """)
                    .setParameter("buoiHocId", buoiHocId)
                    .executeUpdate();
            targetSessionStatus = "DANG_HOAT_DONG";
        }

        // 5. Lấy số buổi đã dùng / tối đa mới nhất của gói
        Object[] pkgRow = (Object[]) entityManager.createNativeQuery("""
                SELECT SoBuoiDaDung, SoBuoiToiDa
                FROM DangKyHoc
                WHERE DangKyID = :dangKyId
                """)
                .setParameter("dangKyId", dangKyId)
                .getSingleResult();

        return HlvDiemDanhResponse.builder()
                .diemDanhId(diemDanhId)
                .buoiHocId(buoiHocId)
                .hocVienId(request.getHocVienId())
                .dangKyId(dangKyId)
                .trangThai(newStatus)
                .truBuoi(finalTruBuoi)
                .ghiChu(cleanNote)
                .soBuoiDaDung(toInt(pkgRow[0]) != null ? toInt(pkgRow[0]) : 0)
                .soBuoiToiDa(toInt(pkgRow[1]) != null ? toInt(pkgRow[1]) : 0)
                .trangThaiBuoiHoc(targetSessionStatus)
                .thoiGianDiemDanh(now)
                .build();
    }

    private Integer toInt(Object raw) {
        if (raw == null) {
            return null;
        }
        if (raw instanceof Number n) {
            return n.intValue();
        }
        if (raw instanceof Object[] arr && arr.length > 0 && arr[0] instanceof Number n) {
            return n.intValue();
        }
        try {
            return Integer.valueOf(raw.toString().trim());
        } catch (Exception ex) {
            return null;
        }
    }

    private boolean toBoolean(Object raw) {
        if (raw == null) {
            return false;
        }
        if (raw instanceof Boolean b) {
            return b;
        }
        if (raw instanceof Number n) {
            return n.intValue() != 0;
        }
        return "true".equalsIgnoreCase(raw.toString().trim()) || "1".equals(raw.toString().trim());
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