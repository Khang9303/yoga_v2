package com.yoga.management.dangky.repository;

import com.yoga.management.dangky.entity.DatLich;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DatLichRepository extends JpaRepository<DatLich, Integer> {
    boolean existsByBuoiHoc_BuoiHocIdAndHocVien_NguoiDungId(Integer buoiHocId, Integer hocVienId);
}