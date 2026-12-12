package com.yoga.management.lophoc.repository;

import com.yoga.management.lophoc.entity.BuoiHoc;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BuoiHocRepository extends JpaRepository<BuoiHoc, Integer> {

    List<BuoiHoc> findAllByLopHoc_LopHocIdOrderByNgayHocAscGioBatDauAsc(Integer lopHocId);

    @Query("""
            SELECT b FROM BuoiHoc b
            LEFT JOIN FETCH b.lopHoc l
            LEFT JOIN FETCH l.khoaHoc k
            JOIN FETCH b.phongTap p
            JOIN FETCH b.huanLuyenVien h
            LEFT JOIN FETCH h.nguoiDung u
            WHERE b.buoiHocId = :buoiHocId
            """)
    Optional<BuoiHoc> findDetailById(@Param("buoiHocId") Integer buoiHocId);

    @Query("""
            SELECT b FROM BuoiHoc b
            WHERE b.huanLuyenVien.hlvId = :hlvId
              AND b.ngayHoc = :ngayHoc
              AND b.trangThai <> 'HUY'
            ORDER BY b.gioBatDau ASC
            """)
    List<BuoiHoc> findActiveByHlvAndNgay(
            @Param("hlvId") Integer hlvId,
            @Param("ngayHoc") LocalDate ngayHoc);

    @Query("""
            SELECT b FROM BuoiHoc b
            WHERE b.phongTap.phongId = :phongId
              AND b.ngayHoc = :ngayHoc
              AND b.trangThai <> 'HUY'
            ORDER BY b.gioBatDau ASC
            """)
    List<BuoiHoc> findActiveByPhongAndNgay(
            @Param("phongId") Integer phongId,
            @Param("ngayHoc") LocalDate ngayHoc);

    @Query("""
            SELECT b FROM BuoiHoc b
            LEFT JOIN FETCH b.lopHoc l
            LEFT JOIN FETCH l.khoaHoc k
            JOIN FETCH b.phongTap p
            JOIN FETCH b.huanLuyenVien h
            LEFT JOIN FETCH h.nguoiDung u
            WHERE (:tuNgay IS NULL OR b.ngayHoc >= :tuNgay)
              AND (:denNgay IS NULL OR b.ngayHoc <= :denNgay)
              AND (:hlvId IS NULL OR h.hlvId = :hlvId)
              AND (:phongId IS NULL OR p.phongId = :phongId)
              AND (:khoaHocId IS NULL OR k.khoaHocId = :khoaHocId)
            ORDER BY b.ngayHoc ASC, b.gioBatDau ASC
            """)
    List<BuoiHoc> searchAdminBuoiHoc(
            @Param("tuNgay") LocalDate tuNgay,
            @Param("denNgay") LocalDate denNgay,
            @Param("hlvId") Integer hlvId,
            @Param("phongId") Integer phongId,
            @Param("khoaHocId") Integer khoaHocId);

    @Query("""
            SELECT COUNT(b) > 0 FROM BuoiHoc b
            WHERE b.huanLuyenVien.hlvId = :hlvId
              AND b.ngayHoc = :ngayHoc
              AND b.trangThai <> 'HUY'
              AND (:excludeBuoiHocId IS NULL OR b.buoiHocId <> :excludeBuoiHocId)
              AND b.gioBatDau < CAST(:gioKetThuc AS LocalTime)
              AND b.gioKetThuc > CAST(:gioBatDau AS LocalTime)
            """)
    boolean existsHlvConflictExcludingId(
            @Param("hlvId") Integer hlvId,
            @Param("ngayHoc") LocalDate ngayHoc,
            @Param("gioBatDau") LocalTime gioBatDau,
            @Param("gioKetThuc") LocalTime gioKetThuc,
            @Param("excludeBuoiHocId") Integer excludeBuoiHocId);

    @Query("""
            SELECT COUNT(b) > 0 FROM BuoiHoc b
            WHERE b.phongTap.phongId = :phongId
              AND b.ngayHoc = :ngayHoc
              AND b.trangThai <> 'HUY'
              AND (:excludeBuoiHocId IS NULL OR b.buoiHocId <> :excludeBuoiHocId)
              AND b.gioBatDau < CAST(:gioKetThuc AS LocalTime)
              AND b.gioKetThuc > CAST(:gioBatDau AS LocalTime)
            """)
    boolean existsPhongConflictExcludingId(
            @Param("phongId") Integer phongId,
            @Param("ngayHoc") LocalDate ngayHoc,
            @Param("gioBatDau") LocalTime gioBatDau,
            @Param("gioKetThuc") LocalTime gioKetThuc,
            @Param("excludeBuoiHocId") Integer excludeBuoiHocId);
    
    @Query("""
            SELECT b FROM BuoiHoc b
            JOIN FETCH b.phongTap p
            LEFT JOIN FETCH b.lopHoc l
            WHERE b.trangThai <> 'HUY'
              AND b.ngayHoc >= :tuNgay
              AND b.ngayHoc <= :denNgay
            """)
    List<BuoiHoc> findActiveSessionsBetweenDates(
            @Param("tuNgay") LocalDate tuNgay,
            @Param("denNgay") LocalDate denNgay);
}