package com.yoga.management.thongbao.entity;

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
@Table(name = "ThongBaoEmail")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ThongBaoEmail {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ThongBaoID")
    private Integer thongBaoId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "NguoiNhanID", nullable = false)
    private NguoiDung nguoiNhan;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "BuoiHocID")
    private BuoiHoc buoiHoc;

    @Column(name = "EmailNhan", nullable = false, length = 100)
    private String emailNhan;

    @Column(name = "TieuDe", nullable = false, length = 255)
    private String tieuDe;

    @Column(name = "NoiDung", nullable = false, columnDefinition = "nvarchar(max)")
    private String noiDung;

    @Column(name = "LoaiThongBao", nullable = false, length = 50)
    private String loaiThongBao;

    @Column(name = "TrangThai", nullable = false, length = 20)
    @Builder.Default
    private String trangThai = "CHO_GUI";

    @Column(name = "SoLanThu", nullable = false)
    @Builder.Default
    private Integer soLanThu = 0;

    @Column(name = "LoiGui", length = 500)
    private String loiGui;

    @Column(name = "NgayTao", nullable = false)
    private LocalDateTime ngayTao;

    @Column(name = "ThoiGianGui")
    private LocalDateTime thoiGianGui;
}