package com.yoga.management.dangky.repository;

import com.yoga.management.dangky.entity.DangKyHoc;
import java.time.LocalDateTime;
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
}