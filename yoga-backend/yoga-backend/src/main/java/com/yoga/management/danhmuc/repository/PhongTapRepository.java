package com.yoga.management.danhmuc.repository;

import com.yoga.management.danhmuc.entity.PhongTap;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PhongTapRepository extends JpaRepository<PhongTap, Integer> {

    List<PhongTap> findByTrangThaiTrueOrderByPhongIdAsc();
}