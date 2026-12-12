package com.yoga.management.dangky.repository;

import com.yoga.management.dangky.entity.DangKyHoc;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface DangKyHocRepository extends JpaRepository<DangKyHoc, Integer> {

    @Query("""
            SELECT COUNT(d) FROM DangKyHoc d
            WHERE d.lopHoc.lopHocId = :lopHocId
              AND d.trangThaiDangKy <> 'DA_HUY'
              AND (
                   d.trangThaiThanhToan = 'DA_THANH_TOAN'
                   OR d.trangThaiDangKy = 'THANH_CONG'
                   OR (d.trangThaiDangKy = 'CHO_THANH_TOAN' AND d.hanGiuCho IS NOT NULL AND d.hanGiuCho > :now)
              )
            """)
    long countActiveRegistrationsByLopHocId(
            @Param("lopHocId") Integer lopHocId,
            @Param("now") LocalDateTime now);

    @Query("""
            SELECT COUNT(d) > 0 FROM DangKyHoc d
            WHERE d.hocVien.nguoiDungId = :hocVienId
              AND d.lopHoc.lopHocId = :lopHocId
              AND d.trangThaiDangKy <> 'DA_HUY'
              AND (
                   d.trangThaiThanhToan = 'DA_THANH_TOAN'
                   OR d.trangThaiDangKy = 'THANH_CONG'
                   OR (d.trangThaiDangKy = 'CHO_THANH_TOAN' AND d.hanGiuCho IS NOT NULL AND d.hanGiuCho > :now)
              )
            """)
    boolean existsActiveOrHoldingByHocVienAndLop(
            @Param("hocVienId") Integer hocVienId,
            @Param("lopHocId") Integer lopHocId,
            @Param("now") LocalDateTime now);

    @Query("""
            SELECT d FROM DangKyHoc d
            JOIN FETCH d.khoaHoc kh
            LEFT JOIN FETCH d.lopHoc lh
            WHERE d.hocVien.nguoiDungId = :hocVienId
            ORDER BY d.ngayDangKy DESC
            """)
    List<DangKyHoc> findAllByHocVienIdOrderByNgayDangKyDesc(
            @Param("hocVienId") Integer hocVienId);

    @Query("""
            SELECT d FROM DangKyHoc d
            JOIN FETCH d.khoaHoc kh
            LEFT JOIN FETCH d.lopHoc lh
            JOIN FETCH d.hocVien hv
            WHERE d.dangKyId = :dangKyId
            """)
    Optional<DangKyHoc> findDetailById(@Param("dangKyId") Integer dangKyId);

    @Query("""
            SELECT d FROM DangKyHoc d
            WHERE d.trangThaiDangKy = 'CHO_THANH_TOAN'
              AND d.trangThaiThanhToan = 'CHUA_THANH_TOAN'
              AND d.hanGiuCho IS NOT NULL
              AND d.hanGiuCho <= :now
            """)
    List<DangKyHoc> findExpiredHoldings(@Param("now") LocalDateTime now);
    
    @Query("""
            SELECT COUNT(d) FROM DangKyHoc d
            WHERE d.trangThaiDangKy <> 'DA_HUY'
              AND (d.trangThaiThanhToan = 'DA_THANH_TOAN' OR d.trangThaiDangKy = 'THANH_CONG')
              AND d.ngayDangKy >= :tuThoiDiem
              AND d.ngayDangKy <= :denThoiDiem
            """)
    long countSuccessfulRegistrationsInPeriod(
            @Param("tuThoiDiem") LocalDateTime tuThoiDiem,
            @Param("denThoiDiem") LocalDateTime denThoiDiem);
    
}