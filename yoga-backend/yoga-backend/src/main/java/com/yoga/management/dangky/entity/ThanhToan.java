package com.yoga.management.dangky.entity;

import com.yoga.management.nguoidung.entity.NguoiDung;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "ThanhToan")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ThanhToan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ThanhToanID")
    private Integer thanhToanId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "DangKyID", nullable = false)
    private DangKyHoc dangKyHoc;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "NguoiThanhToanID", nullable = false)
    private NguoiDung nguoiThanhToan;

    @Column(name = "SoTien", nullable = false, precision = 18, scale = 2)
    private BigDecimal soTien;

    @Column(name = "PhuongThucThanhToan", nullable = false, length = 30)
    @Builder.Default
    private String phuongThucThanhToan = "CHUYEN_KHOAN";

    @Column(name = "MaGiaoDich", length = 100)
    private String maGiaoDich;

    @Column(name = "TrangThai", nullable = false, length = 20)
    @Builder.Default
    private String trangThai = "CHO_XAC_NHAN";

    @Column(name = "NgayThanhToan", nullable = false)
    private LocalDateTime ngayThanhToan;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "NguoiXacNhanID")
    private NguoiDung nguoiXacNhan;

    @Column(name = "NgayXacNhan")
    private LocalDateTime ngayXacNhan;
}