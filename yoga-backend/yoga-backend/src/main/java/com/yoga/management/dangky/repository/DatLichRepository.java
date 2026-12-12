package com.yoga.management.dangky.repository;

import com.yoga.management.dangky.entity.DatLich;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface DatLichRepository extends JpaRepository<DatLich, Integer> {

    boolean existsByBuoiHoc_BuoiHocIdAndHocVien_NguoiDungId(Integer buoiHocId, Integer hocVienId);

    @Query("""
            SELECT dl FROM DatLich dl
            JOIN FETCH dl.buoiHoc bh
            JOIN FETCH dl.hocVien hv
            JOIN FETCH dl.dangKyHoc dk
            WHERE dl.datLichId = :datLichId
            """)
    Optional<DatLich> findDetailById(@Param("datLichId") Integer datLichId);

    @Query("""
            SELECT dl FROM DatLich dl
            JOIN FETCH dl.buoiHoc bh
            JOIN FETCH dl.hocVien hv
            JOIN FETCH dl.dangKyHoc dk
            WHERE dl.buoiHoc.buoiHocId = :buoiHocId
              AND dl.trangThai = 'DA_DAT'
            """)
    List<DatLich> findActiveByBuoiHocId(@Param("buoiHocId") Integer buoiHocId);

    @Query("""
            SELECT dl FROM DatLich dl
            JOIN FETCH dl.buoiHoc bh
            WHERE dl.dangKyHoc.dangKyId = :dangKyId
              AND dl.trangThai <> 'DA_HUY'
            """)
    List<DatLich> findActiveByDangKyId(@Param("dangKyId") Integer dangKyId);

    @Query("""
            SELECT dl FROM DatLich dl
            JOIN FETCH dl.buoiHoc bh
            JOIN FETCH dl.dangKyHoc dk
            JOIN FETCH dk.khoaHoc kh
            LEFT JOIN FETCH bh.lopHoc lh
            LEFT JOIN FETCH bh.huanLuyenVien hlv
            LEFT JOIN FETCH bh.phongTap p
            WHERE dl.hocVien.nguoiDungId = :hocVienId
              AND dl.trangThai <> 'DA_HUY'
              AND bh.trangThai <> 'HUY'
              AND (dk.trangThaiDangKy = 'THANH_CONG' OR dk.trangThaiThanhToan = 'DA_THANH_TOAN')
              AND (:fromDate IS NULL OR bh.ngayHoc >= :fromDate)
              AND (:toDate IS NULL OR bh.ngayHoc <= :toDate)
            ORDER BY bh.ngayHoc ASC, bh.gioBatDau ASC
            """)
    List<DatLich> findScheduleByHocVienId(
            @Param("hocVienId") Integer hocVienId,
            @Param("fromDate") LocalDate fromDate,
            @Param("toDate") LocalDate toDate);

    @Query("""
            SELECT COUNT(dl) > 0 FROM DatLich dl
            JOIN dl.buoiHoc bh
            WHERE dl.hocVien.nguoiDungId = :hocVienId
              AND dl.trangThai <> 'DA_HUY'
              AND bh.trangThai <> 'HUY'
              AND bh.ngayHoc = :ngayHoc
              AND CAST(:gioBatDau AS LocalTime) < bh.gioKetThuc
              AND CAST(:gioKetThuc AS LocalTime) > bh.gioBatDau
            """)
    boolean existsOverlappingBookingForHocVien(
            @Param("hocVienId") Integer hocVienId,
            @Param("ngayHoc") LocalDate ngayHoc,
            @Param("gioBatDau") LocalTime gioBatDau,
            @Param("gioKetThuc") LocalTime gioKetThuc);

    @Query("""
            SELECT COUNT(dl) FROM DatLich dl
            JOIN dl.buoiHoc bh
            WHERE dl.dangKyHoc.dangKyId = :dangKyId
              AND dl.trangThai <> 'DA_HUY'
              AND bh.trangThai <> 'HUY'
              AND bh.trangThai <> 'HOAN_THANH'
            """)
    long countActiveUnfinishedBookingsByDangKyId(@Param("dangKyId") Integer dangKyId);
    
    @Query("""
            SELECT COUNT(dl) FROM DatLich dl
            WHERE dl.buoiHoc.buoiHocId = :buoiHocId
              AND dl.trangThai = 'DA_DAT'
            """)
    long countActiveBookingsByBuoiHocId(@Param("buoiHocId") Integer buoiHocId);
}