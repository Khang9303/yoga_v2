package com.yoga.management.nguoidung.repository;

import com.yoga.management.nguoidung.entity.LichRanhHlv;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface LichRanhHlvRepository extends JpaRepository<LichRanhHlv, Integer> {

    @Query("""
            SELECT r FROM LichRanhHlv r
            WHERE r.huanLuyenVien.hlvId = :hlvId
            ORDER BY r.thu ASC, r.gioBatDau ASC, r.ranhId ASC
            """)
    List<LichRanhHlv> findAllByHlvIdOrderByThuAndGio(@Param("hlvId") Integer hlvId);

    @Query("""
            SELECT r FROM LichRanhHlv r
            WHERE r.ranhId = :ranhId
              AND r.huanLuyenVien.hlvId = :hlvId
            """)
    Optional<LichRanhHlv> findByIdAndHlvId(
            @Param("ranhId") Integer ranhId,
            @Param("hlvId") Integer hlvId);
}