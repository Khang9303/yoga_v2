package com.yoga.management.thongke.repository;

import com.yoga.management.dangky.entity.ThanhToan;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ThongKeRepository extends JpaRepository<ThanhToan, Integer> {

    @Query("""
            SELECT COALESCE(SUM(tt.soTien), 0)
            FROM ThanhToan tt
            WHERE tt.trangThai = 'THANH_CONG'
              AND COALESCE(tt.ngayXacNhan, tt.ngayThanhToan) >= :tuThoiDiem
              AND COALESCE(tt.ngayXacNhan, tt.ngayThanhToan) <= :denThoiDiem
            """)
    BigDecimal sumDoanhThuThanhCong(
            @Param("tuThoiDiem") LocalDateTime tuThoiDiem,
            @Param("denThoiDiem") LocalDateTime denThoiDiem);

    @Query("""
            SELECT tt
            FROM ThanhToan tt
            WHERE tt.trangThai = 'THANH_CONG'
              AND COALESCE(tt.ngayXacNhan, tt.ngayThanhToan) >= :tuThoiDiem
              AND COALESCE(tt.ngayXacNhan, tt.ngayThanhToan) <= :denThoiDiem
            ORDER BY COALESCE(tt.ngayXacNhan, tt.ngayThanhToan) ASC
            """)
    List<ThanhToan> findAllThanhToanThanhCongInRange(
            @Param("tuThoiDiem") LocalDateTime tuThoiDiem,
            @Param("denThoiDiem") LocalDateTime denThoiDiem);

    @Query("""
            SELECT COUNT(tt)
            FROM ThanhToan tt
            WHERE tt.trangThai = 'CHO_XAC_NHAN'
            """)
    long countGiaoDichChoXacNhanHienTai();

    @Query("""
            SELECT tt
            FROM ThanhToan tt
            JOIN FETCH tt.dangKyHoc dk
            JOIN FETCH dk.hocVien hv
            JOIN FETCH dk.khoaHoc kh
            LEFT JOIN FETCH dk.lopHoc lh
            WHERE tt.trangThai = 'CHO_XAC_NHAN'
            ORDER BY tt.ngayThanhToan DESC, tt.thanhToanId DESC
            """)
    List<ThanhToan> findTopGiaoDichChoXacNhan(Pageable pageable);

    @Query("""
            SELECT COUNT(nd)
            FROM NguoiDung nd
            WHERE nd.vaiTro.tenVaiTro = 'ROLE_HOC_VIEN'
              AND nd.ngayTao >= :tuThoiDiem
              AND nd.ngayTao <= :denThoiDiem
            """)
    long countHoiVienMoiInRange(
            @Param("tuThoiDiem") LocalDateTime tuThoiDiem,
            @Param("denThoiDiem") LocalDateTime denThoiDiem);

    @Query("""
            SELECT nd.ngayTao
            FROM NguoiDung nd
            WHERE nd.vaiTro.tenVaiTro = 'ROLE_HOC_VIEN'
              AND nd.ngayTao >= :tuThoiDiem
              AND nd.ngayTao <= :denThoiDiem
            ORDER BY nd.ngayTao ASC
            """)
    List<LocalDateTime> findNgayTaoHoiVienMoiInRange(
            @Param("tuThoiDiem") LocalDateTime tuThoiDiem,
            @Param("denThoiDiem") LocalDateTime denThoiDiem);

    @Query("""
            SELECT COUNT(d)
            FROM DangKyHoc d
            WHERE d.trangThaiDangKy <> 'DA_HUY'
              AND (d.trangThaiThanhToan = 'DA_THANH_TOAN' OR d.trangThaiDangKy = 'THANH_CONG')
              AND d.ngayDangKy >= :tuThoiDiem
              AND d.ngayDangKy <= :denThoiDiem
            """)
    long countDangKyMoiInRange(
            @Param("tuThoiDiem") LocalDateTime tuThoiDiem,
            @Param("denThoiDiem") LocalDateTime denThoiDiem);
    
    
    @Query("""
            SELECT COUNT(b)
            FROM BuoiHoc b
            WHERE b.ngayHoc >= :tuNgay
              AND b.ngayHoc <= :denNgay
            """)
    long countBuoiHocInRange(
            @Param("tuNgay") LocalDate tuNgay,
            @Param("denNgay") LocalDate denNgay);

    @Query("""
            SELECT COUNT(b)
            FROM BuoiHoc b
            WHERE b.ngayHoc >= :tuNgay
              AND b.ngayHoc <= :denNgay
              AND b.trangThai = 'HUY'
            """)
    long countBuoiHocHuyInRange(
            @Param("tuNgay") LocalDate tuNgay,
            @Param("denNgay") LocalDate denNgay);

    @Query("""
            SELECT COUNT(tb)
            FROM ThongBaoEmail tb
            WHERE tb.trangThai = 'THAT_BAI'
            """)
    long countEmailThatBai();

    @Query("""
            SELECT tb
            FROM ThongBaoEmail tb
            WHERE tb.trangThai = 'THAT_BAI'
            ORDER BY tb.ngayTao DESC, tb.thongBaoId DESC
            """)
    List<com.yoga.management.thongbao.entity.ThongBaoEmail> findTopEmailThatBai(
            Pageable pageable);
}