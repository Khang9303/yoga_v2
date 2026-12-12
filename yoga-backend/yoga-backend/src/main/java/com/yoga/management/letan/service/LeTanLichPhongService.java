package com.yoga.management.letan.service;

import com.yoga.management.letan.dto.LeTanLichBuoiHocResponse;
import com.yoga.management.letan.dto.LeTanPhongTrongResponse;
import com.yoga.management.lophoc.entity.BuoiHoc;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class LeTanLichPhongService {

    @PersistenceContext
    private EntityManager entityManager;

    @Transactional(readOnly = true)
    public List<LeTanLichBuoiHocResponse> getLichToanPhongTap(
            LocalDate from,
            LocalDate to,
            String loaiLich,
            Integer hlvId,
            Integer phongId) {

        StringBuilder jpql = new StringBuilder("""
                SELECT bh FROM BuoiHoc bh
                LEFT JOIN FETCH bh.lopHoc lh
                LEFT JOIN FETCH bh.huanLuyenVien hlv
                LEFT JOIN FETCH hlv.nguoiDung hlvNd
                LEFT JOIN FETCH bh.phongTap p
                WHERE 1 = 1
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
        if (hlvId != null) {
            jpql.append(" AND hlv.hlvId = :hlvId");
        }
        if (phongId != null) {
            jpql.append(" AND p.phongId = :phongId");
        }
        jpql.append(" ORDER BY bh.ngayHoc ASC, bh.gioBatDau ASC, bh.buoiHocId ASC");

        var query = entityManager.createQuery(jpql.toString(), BuoiHoc.class);
        if (from != null) {
            query.setParameter("fromDate", from);
        }
        if (to != null) {
            query.setParameter("toDate", to);
        }
        if (loaiLich != null && !loaiLich.isBlank()) {
            query.setParameter("loaiLich", loaiLich.trim().toUpperCase());
        }
        if (hlvId != null) {
            query.setParameter("hlvId", hlvId);
        }
        if (phongId != null) {
            query.setParameter("phongId", phongId);
        }

        List<BuoiHoc> sessions = query.getResultList();
        return sessions.stream().map(this::toLichResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<LeTanPhongTrongResponse> getPhongTrong(
            LocalDate ngay,
            String gioBatDau,
            String gioKetThuc,
            Integer soNguoi) {

        if (ngay == null || gioBatDau == null || gioBatDau.isBlank()
                || gioKetThuc == null || gioKetThuc.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Vui lòng nhập đầy đủ ngày, giờ bắt đầu và giờ kết thúc");
        }

        LocalTime start;
        LocalTime end;
        try {
            start = LocalTime.parse(normalizeTime(gioBatDau));
            end = LocalTime.parse(normalizeTime(gioKetThuc));
        } catch (Exception ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Định dạng giờ không hợp lệ (dùng HH:mm hoặc HH:mm:ss)");
        }

        if (!end.isAfter(start)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Giờ kết thúc phải sau giờ bắt đầu");
        }

        int minCapacity = (soNguoi == null || soNguoi <= 0) ? 1 : soNguoi;

        @SuppressWarnings("unchecked")
        List<Object[]> rows = entityManager.createNativeQuery("""
                SELECT p.PhongID, p.TenPhong, p.SucChua, p.MoTa, p.TrangThai
                FROM PhongTap p
                WHERE p.TrangThai = 1
                  AND p.SucChua >= :minCapacity
                  AND NOT EXISTS (
                      SELECT 1
                      FROM BuoiHoc bh
                      WHERE bh.PhongID = p.PhongID
                        AND CAST(bh.NgayHoc AS DATE) = CAST(:ngay AS DATE)
                        AND bh.TrangThai <> N'HUY'
                        AND CAST(:startTime AS TIME) < CAST(bh.GioKetThuc AS TIME)
                        AND CAST(:endTime AS TIME) > CAST(bh.GioBatDau AS TIME)
                  )
                ORDER BY p.PhongID ASC
                """)
                .setParameter("minCapacity", minCapacity)
                .setParameter("ngay", ngay.toString())
                .setParameter("startTime", start.toString())
                .setParameter("endTime", end.toString())
                .getResultList();

        return rows.stream()
                .map(r -> LeTanPhongTrongResponse.builder()
                        .phongId(r[0] != null ? ((Number) r[0]).intValue() : null)
                        .tenPhong(r[1] != null ? r[1].toString() : "")
                        .sucChua(r[2] != null ? ((Number) r[2]).intValue() : 0)
                        .viTri(r[3] != null ? r[3].toString() : null)
                        .trangThai(r[4] instanceof Boolean b ? b : Boolean.TRUE)
                        .build())
                .toList();
    }

    private String normalizeTime(String raw) {
        String s = raw.trim();
        return s.length() == 5 ? s + ":00" : s;
    }

    private LeTanLichBuoiHocResponse toLichResponse(BuoiHoc bh) {
        Long bookedCount = entityManager.createQuery("""
                SELECT COUNT(dl.datLichId)
                FROM DatLich dl
                WHERE dl.buoiHoc.buoiHocId = :buoiHocId
                  AND dl.trangThai <> 'DA_HUY'
                """, Long.class)
                .setParameter("buoiHocId", bh.getBuoiHocId())
                .getSingleResult();

        String tenHlv = null;
        Integer hlvId = null;
        if (bh.getHuanLuyenVien() != null) {
            hlvId = bh.getHuanLuyenVien().getHlvId();
            tenHlv = bh.getHuanLuyenVien().getNguoiDung() != null
                    ? bh.getHuanLuyenVien().getNguoiDung().getHoTen()
                    : ("HLV #" + hlvId);
        }

        return LeTanLichBuoiHocResponse.builder()
                .buoiHocId(bh.getBuoiHocId())
                .tenBuoiHoc(bh.getTenBuoiHoc())
                .ngayHoc(bh.getNgayHoc())
                .gioBatDau(bh.getGioBatDau())
                .gioKetThuc(bh.getGioKetThuc())
                .loaiLich(bh.getLoaiLich())
                .trangThai(bh.getTrangThai())
                .lopHocId(bh.getLopHoc() != null ? bh.getLopHoc().getLopHocId() : null)
                .tenLop(bh.getLopHoc() != null ? bh.getLopHoc().getTenLop() : null)
                .hlvId(hlvId)
                .tenHlv(tenHlv)
                .phongId(bh.getPhongTap() != null ? bh.getPhongTap().getPhongId() : null)
                .tenPhong(bh.getPhongTap() != null ? bh.getPhongTap().getTenPhong() : null)
                .sucChuaPhong(bh.getPhongTap() != null ? bh.getPhongTap().getSucChua() : null)
                .soHocVienDaDat(bookedCount != null ? bookedCount : 0L)
                .build();
    }
}