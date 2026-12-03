package com.yoga.management.danhmuc.repository;

import com.yoga.management.danhmuc.entity.KhoaHoc;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface KhoaHocRepository extends JpaRepository<KhoaHoc, Integer> {

    @Query("""
            SELECT k FROM KhoaHoc k
            WHERE k.trangThai = true
              AND (:keyword IS NULL OR LOWER(k.tenKhoaHoc) LIKE LOWER(CONCAT('%', :keyword, '%')))
              AND (:loai IS NULL OR k.loaiKhoaHoc = :loai)
            """)
    Page<KhoaHoc> searchPublicKhoaHoc(
            @Param("keyword") String keyword,
            @Param("loai") String loai,
            Pageable pageable);
}