package com.yoga.management.chat.entity;

import com.yoga.management.nguoidung.entity.NguoiDung;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "TinNhanChat")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TinNhanChat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "TinNhanID")
    private Integer tinNhanId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "NguoiGuiID", nullable = false)
    private NguoiDung nguoiGui;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "NguoiNhanID", nullable = false)
    private NguoiDung nguoiNhan;

    @Column(name = "NoiDung", nullable = false, columnDefinition = "NVARCHAR(MAX)")
    private String noiDung;

    @Column(name = "ThoiGianGui", nullable = false)
    private LocalDateTime thoiGianGui;

    @Column(name = "DaDoc", nullable = false)
    private Boolean daDoc;

    @PrePersist
    public void prePersist() {
        if (thoiGianGui == null) {
            thoiGianGui = LocalDateTime.now();
        }
        if (daDoc == null) {
            daDoc = false;
        }
    }
}
