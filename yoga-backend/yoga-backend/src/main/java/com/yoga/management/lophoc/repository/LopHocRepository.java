package com.yoga.management.lophoc.repository;

import com.yoga.management.lophoc.entity.LopHoc;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface LopHocRepository extends JpaRepository<LopHoc, Integer> {

    @Query("""
            SELECT l FROM LopHoc l
            JOIN FETCH l.huanLuyenVien hlv
            JOIN FETCH hlv.nguoiDung
            JOIN FETCH l.phongTap
            WHERE l.khoaHoc.khoaHocId = :khoaHocId
              AND l.trangThai = 'MO_DANG_KY'
            ORDER BY l.ngayBatDau ASC, l.gioBatDau ASC
            """)
    List<LopHoc> findOpenClassesByKhoaHocId(@Param("khoaHocId") Integer khoaHocId);

    @Query("""
            SELECT l FROM LopHoc l
            JOIN FETCH l.khoaHoc kh
            JOIN FETCH l.phongTap pt
            WHERE l.huanLuyenVien.hlvId = :hlvId
              AND l.trangThai IN ('MO_DANG_KY', 'DANG_DIEN_RA')
              AND kh.trangThai = true
            ORDER BY l.ngayBatDau ASC, l.gioBatDau ASC
            """)
    List<LopHoc> findActiveClassesByHlvId(@Param("hlvId") Integer hlvId);
}