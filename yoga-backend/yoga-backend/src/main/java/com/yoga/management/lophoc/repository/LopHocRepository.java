package com.yoga.management.lophoc.repository;

import com.yoga.management.lophoc.entity.LopHoc;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface LopHocRepository extends JpaRepository<LopHoc, Integer> {

    @Query("""
            SELECT l FROM LopHoc l
            WHERE l.khoaHoc.khoaHocId = :khoaHocId
              AND l.trangThai = 'MO_DANG_KY'
            ORDER BY l.ngayBatDau ASC, l.lopHocId ASC
            """)
    List<LopHoc> findOpenClassesByKhoaHocId(@Param("khoaHocId") Integer khoaHocId);
    
    @Query("""
            SELECT l FROM LopHoc l
            WHERE l.huanLuyenVien.hlvId = :hlvId
              AND l.trangThai IN ('MO_DANG_KY', 'DANG_DIEN_RA')
            ORDER BY l.ngayBatDau ASC, l.lopHocId ASC
            """)
    List<LopHoc> findActiveClassesByHlvId(@Param("hlvId") Integer hlvId);

    @Query("""
            SELECT l FROM LopHoc l
            WHERE (:keyword IS NULL OR :keyword = ''
                   OR LOWER(l.tenLop) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(l.khoaHoc.tenKhoaHoc) LIKE LOWER(CONCAT('%', :keyword, '%')))
              AND (:trangThai IS NULL OR :trangThai = '' OR l.trangThai = :trangThai)
            """)
    Page<LopHoc> searchAdminLopHoc(
            @Param("keyword") String keyword,
            @Param("trangThai") String trangThai,
            Pageable pageable);
}