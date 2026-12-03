package com.yoga.management.nguoidung.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "HuanLuyenVien")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HuanLuyenVien {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "HLVID")
    private Integer hlvId;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "NguoiDungID", nullable = false, unique = true)
    private NguoiDung nguoiDung;

    @Column(name = "ChuyenMon", length = 255)
    private String chuyenMon;

    @Column(name = "SoNamKinhNghiem", nullable = false)
    @Builder.Default
    private Integer soNamKinhNghiem = 0;

    @Column(name = "TieuSu", columnDefinition = "nvarchar(max)")
    private String tieuSu;

    @Column(name = "TrangThai", nullable = false)
    @Builder.Default
    private Boolean trangThai = true;
}