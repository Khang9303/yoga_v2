package com.yoga.management.lophoc.entity;

import com.yoga.management.danhmuc.entity.PhongTap;
import com.yoga.management.nguoidung.entity.HuanLuyenVien;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.time.LocalTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "BuoiHoc")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class BuoiHoc {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "BuoiHocID")
    private Integer buoiHocId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "LopHocID")
    private LopHoc lopHoc;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "HLVID", nullable = false)
    private HuanLuyenVien huanLuyenVien;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "PhongID", nullable = false)
    private PhongTap phongTap;

    @Column(name = "TenBuoiHoc", nullable = false, length = 150)
    private String tenBuoiHoc;

    @Column(name = "NgayHoc", nullable = false)
    private LocalDate ngayHoc;

    @Column(name = "GioBatDau", nullable = false)
    private LocalTime gioBatDau;

    @Column(name = "GioKetThuc", nullable = false)
    private LocalTime gioKetThuc;

    @Column(name = "LoaiLich", nullable = false, length = 20)
    private String loaiLich;

    @Column(name = "TrangThai", nullable = false, length = 20)
    @Builder.Default
    private String trangThai = "SAP_TOI";

    @Column(name = "GhiChu", length = 255)
    private String ghiChu;
}