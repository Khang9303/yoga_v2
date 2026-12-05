package com.yoga.management.lophoc.entity;

import com.yoga.management.danhmuc.entity.KhoaHoc;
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
@Table(name = "LopHoc")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LopHoc {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "LopHocID")
    private Integer lopHocId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "KhoaHocID", nullable = false)
    private KhoaHoc khoaHoc;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "HLVID", nullable = false)
    private HuanLuyenVien huanLuyenVien;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "PhongID", nullable = false)
    private PhongTap phongTap;

    @Column(name = "TenLop", nullable = false, length = 150)
    private String tenLop;

    @Column(name = "NgayBatDau", nullable = false)
    private LocalDate ngayBatDau;

    @Column(name = "ThuTrongTuan", nullable = false, length = 20)
    private String thuTrongTuan;

    @Column(name = "GioBatDau", nullable = false)
    private LocalTime gioBatDau;

    @Column(name = "GioKetThuc", nullable = false)
    private LocalTime gioKetThuc;

    @Column(name = "SoHocVienToiDa", nullable = false)
    private Integer soHocVienToiDa;

    @Column(name = "TrangThai", nullable = false, length = 20)
    @Builder.Default
    private String trangThai = "MO_DANG_KY";
}