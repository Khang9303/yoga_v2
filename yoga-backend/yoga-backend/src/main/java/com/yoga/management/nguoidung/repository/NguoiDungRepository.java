package com.yoga.management.nguoidung.repository;

import com.yoga.management.nguoidung.entity.NguoiDung;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NguoiDungRepository extends JpaRepository<NguoiDung, Integer> {
    boolean existsByEmailIgnoreCase(String email);
    Optional<NguoiDung> findByEmailIgnoreCase(String email);
}