package com.yoga.management.dangky.repository;

import com.yoga.management.dangky.entity.ThanhToan;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ThanhToanRepository extends JpaRepository<ThanhToan, Integer> {

    Optional<ThanhToan> findTopByDangKyHoc_DangKyIdOrderByThanhToanIdDesc(Integer dangKyId);

    boolean existsByPhuongThucThanhToanAndMaGiaoDich(String phuongThucThanhToan, String maGiaoDich);

    @Query("""
            SELECT tt FROM ThanhToan tt
            WHERE tt.dangKyHoc.dangKyId IN :dangKyIds
              AND tt.trangThai = 'CHO_XAC_NHAN'
            """)
    List<ThanhToan> findPendingByDangKyIds(@Param("dangKyIds") Collection<Integer> dangKyIds);

    @Query("""
            SELECT tt FROM ThanhToan tt
            JOIN FETCH tt.dangKyHoc dk
            JOIN FETCH dk.hocVien hv
            JOIN FETCH dk.khoaHoc kh
            LEFT JOIN FETCH dk.lopHoc lh
            LEFT JOIN FETCH tt.nguoiXacNhan nxn
            WHERE (:trangThai IS NULL OR :trangThai = '' OR tt.trangThai = :trangThai)
              AND (:keyword IS NULL OR :keyword = ''
                   OR LOWER(hv.hoTen) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(hv.email) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(COALESCE(tt.maGiaoDich, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR CONCAT('dk', CAST(dk.dangKyId AS string)) LIKE LOWER(CONCAT('%', :keyword, '%')))
            ORDER BY tt.ngayThanhToan DESC
            """)
    List<ThanhToan> searchStaffThanhToan(
            @Param("trangThai") String trangThai,
            @Param("keyword") String keyword);

    @Query("""
            SELECT tt FROM ThanhToan tt
            JOIN FETCH tt.dangKyHoc dk
            JOIN FETCH dk.hocVien hv
            JOIN FETCH dk.khoaHoc kh
            LEFT JOIN FETCH dk.lopHoc lh
            LEFT JOIN FETCH tt.nguoiXacNhan nxn
            WHERE tt.thanhToanId = :thanhToanId
            """)
    Optional<ThanhToan> findDetailById(@Param("thanhToanId") Integer thanhToanId);

    @Query("""
            SELECT tt FROM ThanhToan tt
            JOIN FETCH tt.dangKyHoc dk
            JOIN FETCH dk.khoaHoc kh
            LEFT JOIN FETCH dk.lopHoc lh
            WHERE dk.hocVien.nguoiDungId = :hocVienId
            ORDER BY tt.ngayThanhToan DESC
            """)
    List<ThanhToan> findAllByHocVienIdOrderByNgayThanhToanDesc(
            @Param("hocVienId") Integer hocVienId);
}