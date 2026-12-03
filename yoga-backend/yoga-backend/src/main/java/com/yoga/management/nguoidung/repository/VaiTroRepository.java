package com.yoga.management.nguoidung.repository;

import com.yoga.management.nguoidung.entity.VaiTro;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VaiTroRepository extends JpaRepository<VaiTro, Integer> {
    Optional<VaiTro> findByTenVaiTro(String tenVaiTro);
}