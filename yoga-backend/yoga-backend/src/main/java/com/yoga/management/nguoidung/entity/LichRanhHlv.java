package com.yoga.management.nguoidung.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;
import java.time.LocalTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "LichRanhHLV")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LichRanhHlv {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "LichRanhID")
    private Integer ranhId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "HLVID", nullable = false)
    private HuanLuyenVien huanLuyenVien;

    @Column(name = "Thu", nullable = false)
    private Integer thu; // 2 = Thứ 2 .. 8 = Chủ nhật

    @Column(name = "GioBatDau", nullable = false)
    private LocalTime gioBatDau;

    @Column(name = "GioKetThuc", nullable = false)
    private LocalTime gioKetThuc;

    @Transient
    @Builder.Default
    private Boolean trangThai = true;
}