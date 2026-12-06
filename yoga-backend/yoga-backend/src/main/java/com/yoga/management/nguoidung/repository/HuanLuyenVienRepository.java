package com.yoga.management.nguoidung.repository;

import com.yoga.management.nguoidung.entity.HuanLuyenVien;
import jakarta.persistence.LockModeType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface HuanLuyenVienRepository extends JpaRepository<HuanLuyenVien, Integer> {

    Optional<HuanLuyenVien> findByNguoiDung_NguoiDungId(Integer nguoiDungId);

    @Query("""
            SELECT h FROM HuanLuyenVien h
            JOIN FETCH h.nguoiDung nd
            WHERE h.trangThai = true AND nd.trangThai = true
            ORDER BY h.soNamKinhNghiem DESC, h.hlvId ASC
            """)
    List<HuanLuyenVien> findAllActivePublic();

    @Query("""
            SELECT h FROM HuanLuyenVien h
            JOIN FETCH h.nguoiDung nd
            WHERE h.hlvId = :hlvId AND h.trangThai = true AND nd.trangThai = true
            """)
    Optional<HuanLuyenVien> findActivePublicById(@Param("hlvId") Integer hlvId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT h FROM HuanLuyenVien h
            JOIN FETCH h.nguoiDung nd
            WHERE h.hlvId = :hlvId AND h.trangThai = true AND nd.trangThai = true
            """)
    Optional<HuanLuyenVien> findByIdForUpdate(@Param("hlvId") Integer hlvId);
}