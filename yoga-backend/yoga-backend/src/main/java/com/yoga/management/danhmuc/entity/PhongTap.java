package com.yoga.management.danhmuc.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "PhongTap")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PhongTap {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "PhongID")
    private Integer phongId;

    @Column(name = "TenPhong", nullable = false, length = 100)
    private String tenPhong;

    @Column(name = "SucChua", nullable = false)
    private Integer sucChua;

    @Column(name = "MoTa", length = 255)
    private String moTa;

    @Column(name = "TrangThai", nullable = false)
    @Builder.Default
    private Boolean trangThai = true;
}