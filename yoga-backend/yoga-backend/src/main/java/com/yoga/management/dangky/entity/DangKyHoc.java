package com.yoga.management.dangky.entity;

import com.yoga.management.danhmuc.entity.KhoaHoc;
import com.yoga.management.lophoc.entity.LopHoc;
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
import java.time.LocalDate;
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "DangKyHoc")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DangKyHoc {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "DangKyID")
    private Integer dangKyId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "HocVienID", nullable = false)
    private NguoiDung hocVien;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "KhoaHocID", nullable = false)
    private KhoaHoc khoaHoc;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "LopHocID")
    private LopHoc lopHoc;

    @Column(name = "SoBuoiToiDa", nullable = false)
    private Integer soBuoiToiDa;

    @Column(name = "SoBuoiDaDung", nullable = false)
    @Builder.Default
    private Integer soBuoiDaDung = 0;

    @Column(name = "NgayDangKy", nullable = false)
    private LocalDateTime ngayDangKy;

    @Column(name = "HanGiuCho")
    private LocalDateTime hanGiuCho;

    @Column(name = "NgayHetHan")
    private LocalDate ngayHetHan;

    @Column(name = "TrangThaiThanhToan", nullable = false, length = 30)
    @Builder.Default
    private String trangThaiThanhToan = "CHUA_THANH_TOAN";

    @Column(name = "TrangThaiDangKy", nullable = false, length = 30)
    @Builder.Default
    private String trangThaiDangKy = "CHO_THANH_TOAN";
}