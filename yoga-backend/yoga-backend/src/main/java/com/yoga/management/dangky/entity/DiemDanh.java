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
@Table(name = "DiemDanh")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DiemDanh {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "DiemDanhID")
    private Integer diemDanhId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "BuoiHocID", nullable = false)
    private BuoiHoc buoiHoc;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "HocVienID", nullable = false)
    private NguoiDung hocVien;

    @Column(name = "TrangThai", nullable = false, length = 20)
    private String trangThai;

    @Column(name = "ThoiGianDiemDanh", nullable = false)
    private LocalDateTime thoiGianDiemDanh;

    @Column(name = "GhiChu", length = 255)
    private String ghiChu;
}