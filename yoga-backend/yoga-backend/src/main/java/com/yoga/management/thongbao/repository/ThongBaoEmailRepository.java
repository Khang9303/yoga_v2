package com.yoga.management.thongbao.repository;

import com.yoga.management.thongbao.entity.ThongBaoEmail;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ThongBaoEmailRepository extends JpaRepository<ThongBaoEmail, Integer> {

    @Query("""
            SELECT tb FROM ThongBaoEmail tb
            JOIN FETCH tb.nguoiNhan nn
            LEFT JOIN FETCH tb.buoiHoc bh
            WHERE (:trangThai IS NULL OR :trangThai = '' OR tb.trangThai = :trangThai)
              AND (:loaiThongBao IS NULL OR :loaiThongBao = '' OR tb.loaiThongBao = :loaiThongBao)
              AND (:keyword IS NULL OR :keyword = ''
                   OR LOWER(tb.emailNhan) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(tb.tieuDe) LIKE LOWER(CONCAT('%', :keyword, '%'))
                   OR LOWER(nn.hoTen) LIKE LOWER(CONCAT('%', :keyword, '%')))
            ORDER BY tb.ngayTao DESC, tb.thongBaoId DESC
            """)
    Page<ThongBaoEmail> searchAdminEmails(
            @Param("trangThai") String trangThai,
            @Param("loaiThongBao") String loaiThongBao,
            @Param("keyword") String keyword,
            Pageable pageable);

    List<ThongBaoEmail> findTop50ByTrangThaiInAndSoLanThuLessThanOrderByNgayTaoAsc(
            List<String> trangThaiList, Integer maxSoLanThu);

    boolean existsByNguoiNhan_NguoiDungIdAndBuoiHoc_BuoiHocIdAndLoaiThongBao(
            Integer nguoiNhanId, Integer buoiHocId, String loaiThongBao);
}
