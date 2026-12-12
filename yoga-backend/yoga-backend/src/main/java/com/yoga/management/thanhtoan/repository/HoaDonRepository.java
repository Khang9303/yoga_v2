package com.yoga.management.thanhtoan.repository;

import com.yoga.management.thanhtoan.entity.HoaDon;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface HoaDonRepository extends JpaRepository<HoaDon, Integer> {

    Optional<HoaDon> findByThanhToan_ThanhToanId(Integer thanhToanId);

    @Query("""
            SELECT hd FROM HoaDon hd
            JOIN FETCH hd.thanhToan tt
            JOIN FETCH tt.dangKyHoc dk
            JOIN FETCH dk.khoaHoc kh
            LEFT JOIN FETCH dk.lopHoc lh
            WHERE dk.hocVien.nguoiDungId = :hocVienId
            ORDER BY hd.ngayLap DESC
            """)
    List<HoaDon> findAllByHocVienIdOrderByNgayLapDesc(@Param("hocVienId") Integer hocVienId);

    @Query("""
            SELECT h FROM HoaDon h
            WHERE h.ngayLap >= :tuThoiDiem
              AND h.ngayLap <= :denThoiDiem
            ORDER BY h.ngayLap ASC
            """)
    List<HoaDon> findAllInPeriod(
            @Param("tuThoiDiem") LocalDateTime tuThoiDiem,
            @Param("denThoiDiem") LocalDateTime denThoiDiem);
}