package com.yoga.management.danhmuc.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "KhoaHoc")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class KhoaHoc {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "KhoaHocID")
    private Integer khoaHocId;

    @Column(name = "TenKhoaHoc", nullable = false, length = 150)
    private String tenKhoaHoc;

    @Column(name = "MoTa", columnDefinition = "NVARCHAR(MAX)")
    private String moTa;

    @Column(name = "GiaTien", nullable = false, precision = 18, scale = 2)
    private BigDecimal giaTien;

    @Column(name = "LoaiKhoaHoc", nullable = false, length = 20)
    private String loaiKhoaHoc; // NHOM | 1ON1

    @Column(name = "TongSoBuoi", nullable = false)
    private Integer tongSoBuoi;

    @Column(name = "ThoiHanNgay")
    private Integer thoiHanNgay; // NULL = không hạn

    @Column(name = "TrangThai", nullable = false)
    @Builder.Default
    private Boolean trangThai = true;
}