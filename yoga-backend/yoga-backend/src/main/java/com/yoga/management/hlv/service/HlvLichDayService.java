package com.yoga.management.hlv.service;

import com.yoga.management.common.exception.ResourceNotFoundException;
import com.yoga.management.dangky.entity.DatLich;
import com.yoga.management.hlv.dto.HlvLichDayHocVienItem;
import com.yoga.management.hlv.dto.HlvLichDayResponse;
import com.yoga.management.lophoc.entity.BuoiHoc;
import com.yoga.management.nguoidung.entity.HuanLuyenVien;
import com.yoga.management.nguoidung.entity.NguoiDung;
import com.yoga.management.nguoidung.repository.NguoiDungRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class HlvLichDayService {

    @PersistenceContext
    private EntityManager entityManager;

    private final NguoiDungRepository nguoiDungRepository;

    @Transactional(readOnly = true)
    public List<HlvLichDayResponse> getLichDayCuaToi(
            LocalDate from,
            LocalDate to,
            String loaiLich,
            String trangThai) {

        NguoiDung currentUser = getCurrentNguoiDung();
        HuanLuyenVien hlv = findHlvByNguoiDungId(currentUser.getNguoiDungId());

        StringBuilder jpql = new StringBuilder("""
                SELECT DISTINCT bh FROM BuoiHoc bh
                LEFT JOIN FETCH bh.lopHoc lh
                LEFT JOIN FETCH bh.phongTap p
                JOIN FETCH bh.huanLuyenVien hlv
                WHERE hlv.hlvId = :hlvId
                """);

        if (from != null) {
            jpql.append(" AND bh.ngayHoc >= :fromDate");
        }
        if (to != null) {
            jpql.append(" AND bh.ngayHoc <= :toDate");
        }
        if (loaiLich != null && !loaiLich.isBlank()) {
            jpql.append(" AND UPPER(bh.loaiLich) = :loaiLich");
        }
        if (trangThai != null && !trangThai.isBlank()) {
            jpql.append(" AND UPPER(bh.trangThai) = :trangThai");
        }
        jpql.append(" ORDER BY bh.ngayHoc ASC, bh.gioBatDau ASC, bh.buoiHocId ASC");

        var query = entityManager.createQuery(jpql.toString(), BuoiHoc.class)
                .setParameter("hlvId", hlv.getHlvId());

        if (from != null) {
            query.setParameter("fromDate", from);
        }
        if (to != null) {
            query.setParameter("toDate", to);
        }
        if (loaiLich != null && !loaiLich.isBlank()) {
            query.setParameter("loaiLich", loaiLich.trim().toUpperCase());
        }
        if (trangThai != null && !trangThai.isBlank()) {
            query.setParameter("trangThai", trangThai.trim().toUpperCase());
        }

        List<BuoiHoc> sessions = query.getResultList();
        return sessions.stream().map(this::toLichDayResponse).toList();
    }

    private HlvLichDayResponse toLichDayResponse(BuoiHoc bh) {
        List<DatLich> bookings = entityManager.createQuery("""
                SELECT dl FROM DatLich dl
                JOIN FETCH dl.hocVien hv
                WHERE dl.buoiHoc.buoiHocId = :buoiHocId
                  AND dl.trangThai <> 'DA_HUY'
                ORDER BY dl.datLichId ASC
                """, DatLich.class)
                .setParameter("buoiHocId", bh.getBuoiHocId())
                .getResultList();

        @SuppressWarnings("unchecked")
        List<Object[]> attendanceRows = entityManager.createNativeQuery("""
                SELECT DiemDanhID, HocVienID, TrangThai, TruBuoi, GhiChu
                FROM DiemDanh
                WHERE BuoiHocID = :buoiHocId
                """)
                .setParameter("buoiHocId", bh.getBuoiHocId())
                .getResultList();

        Map<Integer, Object[]> attendanceMap = new HashMap<>();
        for (Object[] ar : attendanceRows) {
            if (ar[1] != null) {
                attendanceMap.put(((Number) ar[1]).intValue(), ar);
            }
        }

        List<HlvLichDayHocVienItem> students = bookings.stream()
                .map(dl -> {
                    Integer hvId = dl.getHocVien() != null ? dl.getHocVien().getNguoiDungId() : null;
                    Object[] att = hvId != null ? attendanceMap.get(hvId) : null;
                    Boolean truBuoiVal = null;
                    if (att != null && att[3] != null) {
                        if (att[3] instanceof Boolean b) {
                            truBuoiVal = b;
                        } else if (att[3] instanceof Number n) {
                            truBuoiVal = n.intValue() != 0;
                        }
                    }
                    return HlvLichDayHocVienItem.builder()
                            .datLichId(dl.getDatLichId())
                            .hocVienId(hvId)
                            .hoTen(dl.getHocVien() != null ? dl.getHocVien().getHoTen() : null)
                            .email(dl.getHocVien() != null ? dl.getHocVien().getEmail() : null)
                            .soDienThoai(dl.getHocVien() != null ? dl.getHocVien().getSoDienThoai() : null)
                            .trangThaiDatLich(dl.getTrangThai())
                            .diemDanhId(att != null && att[0] != null ? ((Number) att[0]).intValue() : null)
                            .trangThaiDiemDanh(att != null && att[2] != null ? att[2].toString() : null)
                            .truBuoi(truBuoiVal)
                            .ghiChuDiemDanh(att != null && att[4] != null ? att[4].toString() : null)
                            .build();
                })
                .toList();

        return HlvLichDayResponse.builder()
                .buoiHocId(bh.getBuoiHocId())
                .tenBuoiHoc(bh.getTenBuoiHoc())
                .ngayHoc(bh.getNgayHoc())
                .gioBatDau(bh.getGioBatDau())
                .gioKetThuc(bh.getGioKetThuc())
                .loaiLich(bh.getLoaiLich())
                .trangThai(bh.getTrangThai())
                .lopHocId(bh.getLopHoc() != null ? bh.getLopHoc().getLopHocId() : null)
                .tenLop(bh.getLopHoc() != null ? bh.getLopHoc().getTenLop() : null)
                .phongId(bh.getPhongTap() != null ? bh.getPhongTap().getPhongId() : null)
                .tenPhong(bh.getPhongTap() != null ? bh.getPhongTap().getTenPhong() : null)
                .sucChuaPhong(bh.getPhongTap() != null ? bh.getPhongTap().getSucChua() : null)
                .soHocVienDaDat(students.size())
                .danhSachHocVien(students)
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