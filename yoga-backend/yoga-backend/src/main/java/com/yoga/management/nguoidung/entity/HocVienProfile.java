package com.yoga.management.nguoidung.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.MapsId;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "HocVienProfile")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HocVienProfile {

    @Id
    @Column(name = "HocVienID")
    private Integer hocVienId;

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "HocVienID")
    private NguoiDung nguoiDung;

    @Column(name = "TienSuBenhLy", columnDefinition = "nvarchar(max)")
    private String tienSuBenhLy;

    @Column(name = "MucTieuTapLuyen", length = 255)
    private String mucTieuTapLuyen;

    @Column(name = "GhiChuChoHLV", columnDefinition = "nvarchar(max)")
    private String ghiChuChoHLV;

    @Column(name = "DongYChiaSeHLV", nullable = false)
    @Builder.Default
    private Boolean dongYChiaSeHLV = false;

    @Column(name = "NgayCapNhat", nullable = false)
    @Builder.Default
    private LocalDateTime ngayCapNhat = LocalDateTime.now();
}