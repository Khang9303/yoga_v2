package com.yoga.management.thanhtoan.entity;

import com.yoga.management.dangky.entity.ThanhToan;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "HoaDon")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HoaDon {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "HoaDonID")
    private Integer hoaDonId;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ThanhToanID", nullable = false, unique = true)
    private ThanhToan thanhToan;

    @Column(name = "MaHoaDon", nullable = false, unique = true, length = 30)
    private String maHoaDon;

    @Column(name = "TongTien", nullable = false, precision = 18, scale = 2)
    private BigDecimal tongTien;

    @Column(name = "NgayLap", nullable = false)
    private LocalDateTime ngayLap;

    @Column(name = "GhiChu", length = 255)
    private String ghiChu;
}