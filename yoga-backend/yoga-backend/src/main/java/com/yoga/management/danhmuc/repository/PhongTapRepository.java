package com.yoga.management.danhmuc.repository;

import com.yoga.management.danhmuc.entity.PhongTap;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PhongTapRepository extends JpaRepository<PhongTap, Integer> {

    List<PhongTap> findByTrangThaiTrueOrderByPhongIdAsc();

    @Query("""
            SELECT p FROM PhongTap p
            WHERE (:keyword IS NULL OR :keyword = ''
                   OR LOWER(p.tenPhong) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(COALESCE(p.moTa, '')) LIKE LOWER(CONCAT('%', :keyword, '%')))
              AND (:trangThai IS NULL OR p.trangThai = :trangThai)
            """)
    Page<PhongTap> searchAdminPhongTap(
            @Param("keyword") String keyword,
            @Param("trangThai") Boolean trangThai,
            Pageable pageable);
}