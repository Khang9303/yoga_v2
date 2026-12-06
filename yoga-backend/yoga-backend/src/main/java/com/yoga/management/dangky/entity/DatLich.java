package com.yoga.management.dangky.entity;

import com.yoga.management.lophoc.entity.BuoiHoc;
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
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "DatLich")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DatLich {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "DatLichID")
    private Integer datLichId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "BuoiHocID", nullable = false)
    private BuoiHoc buoiHoc;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "HocVienID", nullable = false)
    private NguoiDung hocVien;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "DangKyID", nullable = false)
    private DangKyHoc dangKyHoc;

    @Column(name = "TrangThai", nullable = false, length = 20)
    @Builder.Default
    private String trangThai = "DA_DAT";

    @Column(name = "NgayDat", nullable = false)
    private LocalDateTime ngayDat;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "DatBoiID")
    private NguoiDung datBoi;
}