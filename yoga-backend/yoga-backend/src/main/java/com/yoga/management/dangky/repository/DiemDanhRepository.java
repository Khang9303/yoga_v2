package com.yoga.management.dangky.repository;

import com.yoga.management.dangky.entity.DiemDanh;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface DiemDanhRepository extends JpaRepository<DiemDanh, Integer> {

    @Query("""
            SELECT dd FROM DiemDanh dd
            JOIN FETCH dd.buoiHoc bh
            LEFT JOIN FETCH bh.lopHoc lh
            LEFT JOIN FETCH lh.khoaHoc kh
            LEFT JOIN FETCH bh.huanLuyenVien hlv
            LEFT JOIN FETCH bh.phongTap p
            WHERE dd.hocVien.nguoiDungId = :hocVienId
            ORDER BY bh.ngayHoc DESC, bh.gioBatDau DESC
            """)
    List<DiemDanh> findAllByHocVienIdOrderByBuoiHocDesc(@Param("hocVienId") Integer hocVienId);
//    List<DiemDanh> findAllByBuoiHoc_BuoiHocIdAndTruBuoiTrue(Integer buoiHocId);
}