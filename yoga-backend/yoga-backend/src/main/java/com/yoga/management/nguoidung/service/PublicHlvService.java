package com.yoga.management.nguoidung.service;

import com.yoga.management.common.exception.ResourceNotFoundException;
import com.yoga.management.lophoc.entity.LopHoc;
import com.yoga.management.lophoc.repository.LopHocRepository;
import com.yoga.management.nguoidung.dto.HlvPublicDetailDTO;
import com.yoga.management.nguoidung.dto.HlvPublicSummaryDTO;
import com.yoga.management.nguoidung.dto.LopPhuTrachPublicDTO;
import com.yoga.management.nguoidung.entity.HuanLuyenVien;
import com.yoga.management.nguoidung.repository.HuanLuyenVienRepository;
import java.time.format.DateTimeFormatter;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PublicHlvService {

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("yyyy-MM-dd");
    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("HH:mm");

    private final HuanLuyenVienRepository huanLuyenVienRepository;
    private final LopHocRepository lopHocRepository;

    public List<HlvPublicSummaryDTO> getDanhSachHlvCongKhai() {
        return huanLuyenVienRepository.findAllActivePublic()
                .stream()
                .map(this::toSummaryDto)
                .toList();
    }

    public HlvPublicDetailDTO getChiTietHlvCongKhai(Integer hlvId) {
        HuanLuyenVien hlv = huanLuyenVienRepository.findActivePublicById(hlvId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy huấn luyện viên với mã: " + hlvId));

        List<LopPhuTrachPublicDTO> lopDangPhuTrach = lopHocRepository.findActiveClassesByHlvId(hlvId)
                .stream()
                .map(this::toLopPhuTrachDto)
                .toList();

        return HlvPublicDetailDTO.builder()
                .hlvId(hlv.getHlvId())
                .hoTen(hlv.getNguoiDung().getHoTen())
                .chuyenMon(hlv.getChuyenMon())
                .soNamKinhNghiem(hlv.getSoNamKinhNghiem())
                .tieuSu(hlv.getTieuSu())
                .lopDangPhuTrach(lopDangPhuTrach)
                .build();
    }

    private HlvPublicSummaryDTO toSummaryDto(HuanLuyenVien hlv) {
        return HlvPublicSummaryDTO.builder()
                .hlvId(hlv.getHlvId())
                .hoTen(hlv.getNguoiDung().getHoTen())
                .chuyenMon(hlv.getChuyenMon())
                .soNamKinhNghiem(hlv.getSoNamKinhNghiem())
                .tieuSu(hlv.getTieuSu())
                .build();
    }

    private LopPhuTrachPublicDTO toLopPhuTrachDto(LopHoc lop) {
        return LopPhuTrachPublicDTO.builder()
                .lopHocId(lop.getLopHocId())
                .khoaHocId(lop.getKhoaHoc().getKhoaHocId())
                .tenKhoaHoc(lop.getKhoaHoc().getTenKhoaHoc())
                .tenLop(lop.getTenLop())
                .tenPhong(lop.getPhongTap().getTenPhong())
                .ngayBatDau(lop.getNgayBatDau().format(DATE_FMT))
                .thuTrongTuan(lop.getThuTrongTuan())
                .gioBatDau(lop.getGioBatDau().format(TIME_FMT))
                .gioKetThuc(lop.getGioKetThuc().format(TIME_FMT))
                .trangThai(lop.getTrangThai())
                .build();
    }
}