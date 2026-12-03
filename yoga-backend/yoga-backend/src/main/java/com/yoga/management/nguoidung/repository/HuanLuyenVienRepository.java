package com.yoga.management.nguoidung.repository;

import com.yoga.management.nguoidung.entity.HuanLuyenVien;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface HuanLuyenVienRepository extends JpaRepository<HuanLuyenVien, Integer> {
    Optional<HuanLuyenVien> findByNguoiDung_NguoiDungId(Integer nguoiDungId);
}