package com.yoga.management.lophoc.repository;

import com.yoga.management.lophoc.entity.BuoiHoc;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BuoiHocRepository extends JpaRepository<BuoiHoc, Integer> {

    List<BuoiHoc> findAllByLopHoc_LopHocIdOrderByNgayHocAscGioBatDauAsc(Integer lopHocId);

    @Query("""
            SELECT b FROM BuoiHoc b
            WHERE b.phongTap.phongId = :phongId
              AND b.ngayHoc = :ngayHoc
              AND b.trangThai <> 'HUY'
            """)
    List<BuoiHoc> findActiveByPhongAndNgay(
            @Param("phongId") Integer phongId,
            @Param("ngayHoc") LocalDate ngayHoc);

    @Query("""
            SELECT b FROM BuoiHoc b
            WHERE b.huanLuyenVien.hlvId = :hlvId
              AND b.ngayHoc = :ngayHoc
              AND b.trangThai <> 'HUY'
            """)
    List<BuoiHoc> findActiveByHlvAndNgay(
            @Param("hlvId") Integer hlvId,
            @Param("ngayHoc") LocalDate ngayHoc);
}