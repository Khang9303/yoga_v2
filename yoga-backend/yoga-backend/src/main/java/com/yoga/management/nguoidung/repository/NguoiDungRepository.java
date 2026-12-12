package com.yoga.management.nguoidung.repository;

import com.yoga.management.nguoidung.entity.NguoiDung;
import java.time.LocalDateTime;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface NguoiDungRepository extends JpaRepository<NguoiDung, Integer> {

    Optional<NguoiDung> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    @Query("""
            SELECT nd FROM NguoiDung nd
            JOIN FETCH nd.vaiTro vt
            WHERE (:vaiTro IS NULL OR :vaiTro = '' OR UPPER(vt.tenVaiTro) = UPPER(:vaiTro))
              AND (:trangThai IS NULL OR nd.trangThai = :trangThai)
              AND (:keyword IS NULL OR :keyword = ''
                   OR LOWER(nd.hoTen) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(nd.email) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(COALESCE(nd.soDienThoai, '')) LIKE LOWER(CONCAT('%', :keyword, '%')))
            """)
    Page<NguoiDung> searchAdminNguoiDung(
            @Param("vaiTro") String vaiTro,
            @Param("trangThai") Boolean trangThai,
            @Param("keyword") String keyword,
            Pageable pageable);

    @Query("""
            SELECT COUNT(nd) FROM NguoiDung nd
            JOIN nd.vaiTro vt
            WHERE UPPER(vt.tenVaiTro) IN ('ROLE_HOCVIEN', 'HOCVIEN')
              AND nd.ngayTao >= :tuThoiDiem
              AND nd.ngayTao <= :denThoiDiem
            """)
    long countNewMembersInPeriod(
            @Param("tuThoiDiem") LocalDateTime tuThoiDiem,
            @Param("denThoiDiem") LocalDateTime denThoiDiem);

    @Query("""
            SELECT COUNT(nd) FROM NguoiDung nd
            JOIN nd.vaiTro vt
            WHERE UPPER(vt.tenVaiTro) IN ('ROLE_HOCVIEN', 'HOCVIEN')
              AND nd.trangThai = true
            """)
    long countActiveMembers();
}