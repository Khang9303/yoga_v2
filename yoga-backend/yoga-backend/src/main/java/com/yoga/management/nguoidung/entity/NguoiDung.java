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
import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "NguoiDung")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NguoiDung {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "NguoiDungID")
    private Integer nguoiDungId;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "VaiTroID", nullable = false)
    private VaiTro vaiTro;

    @Column(name = "HoTen", nullable = false, length = 100)
    private String hoTen;

    @Column(name = "Email", nullable = false, unique = true, length = 100)
    private String email;

    @Column(name = "SoDienThoai", length = 15)
    private String soDienThoai;

    @Column(name = "MatKhauHash", length = 255)
    private String matKhauHash;

    @Column(name = "Provider", nullable = false, length = 20)
    @Builder.Default
    private String provider = "LOCAL";

    @Column(name = "ProviderId", length = 255)
    private String providerId;

    @Column(name = "EmailDaXacThuc", nullable = false)
    @Builder.Default
    private Boolean emailDaXacThuc = false;

    @Column(name = "TrangThai", nullable = false)
    @Builder.Default
    private Boolean trangThai = true;

    @Column(name = "NgayTao", nullable = false)
    @Builder.Default
    private LocalDateTime ngayTao = LocalDateTime.now();
}