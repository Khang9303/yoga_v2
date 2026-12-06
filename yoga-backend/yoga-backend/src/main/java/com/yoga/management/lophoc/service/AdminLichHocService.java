package com.yoga.management.lophoc.service;

import com.yoga.management.lophoc.dto.BuoiHocResponse;
import com.yoga.management.lophoc.entity.BuoiHoc;
import com.yoga.management.lophoc.repository.BuoiHocRepository;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AdminLichHocService {

    private final BuoiHocRepository buoiHocRepository;

    @Transactional(readOnly = true)
    public List<BuoiHocResponse> getLichAdmin(
            LocalDate tuNgay,
            LocalDate denNgay,
            Integer hlvId,
            Integer phongId,
            Integer khoaHocId) {
        List<BuoiHoc> list = buoiHocRepository.searchAdminBuoiHoc(
                tuNgay, denNgay, hlvId, phongId, khoaHocId);
        return list.stream().map(this::toDto).toList();
    }

    private String resolveTrangThai(BuoiHoc b) {
        if ("HUY".equalsIgnoreCase(b.getTrangThai())) {
            return "HUY";
        }
        LocalDate ngay = b.getNgayHoc();
        LocalTime ketThuc = b.getGioKetThuc();
        if (ngay != null && ketThuc != null) {
            LocalDateTime endAt = LocalDateTime.of(ngay, ketThuc);
            if (endAt.isBefore(LocalDateTime.now())) {
                return "HOAN_THANH";
            }
        }
        return (b.getTrangThai() == null || b.getTrangThai().isBlank()) ? "SAP_TOI" : b.getTrangThai();
    }

    private BuoiHocResponse toDto(BuoiHoc b) {
        String tenHlv = (b.getHuanLuyenVien() != null && b.getHuanLuyenVien().getNguoiDung() != null)
                ? b.getHuanLuyenVien().getNguoiDung().getHoTen()
                : ("HLV #" + b.getHuanLuyenVien().getHlvId());

        return BuoiHocResponse.builder()
                .buoiHocId(b.getBuoiHocId())
                .tenBuoiHoc(b.getTenBuoiHoc())
                .ngayHoc(b.getNgayHoc())
                .gioBatDau(b.getGioBatDau())
                .gioKetThuc(b.getGioKetThuc())
                .phongId(b.getPhongTap().getPhongId())
                .tenPhong(b.getPhongTap().getTenPhong())
                .hlvId(b.getHuanLuyenVien().getHlvId())
                .tenHlv(tenHlv)
                .loaiLich(b.getLoaiLich())
                .trangThai(resolveTrangThai(b))
                .build();
    }
}