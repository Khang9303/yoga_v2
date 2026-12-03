package com.yoga.management.danhmuc.service;

import com.yoga.management.common.exception.ResourceNotFoundException;
import com.yoga.management.dangky.repository.DangKyHocRepository;
import com.yoga.management.danhmuc.dto.PublicKhoaHocDetailDto;
import com.yoga.management.danhmuc.dto.PublicKhoaHocDto;
import com.yoga.management.danhmuc.dto.PublicLopHocItemDto;
import com.yoga.management.danhmuc.entity.KhoaHoc;
import com.yoga.management.danhmuc.repository.KhoaHocRepository;
import com.yoga.management.lophoc.entity.LopHoc;
import com.yoga.management.lophoc.repository.LopHocRepository;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Collections;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PublicDanhMucService {

    private static final ZoneId VIETNAM_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private final KhoaHocRepository khoaHocRepository;
    private final LopHocRepository lopHocRepository;
    private final DangKyHocRepository dangKyHocRepository;

    @Transactional(readOnly = true)
    public Page<PublicKhoaHocDto> getPublicKhoaHoc(String keyword, String loai, Pageable pageable) {
        String cleanKeyword = (keyword != null && !keyword.isBlank()) ? keyword.trim() : null;
        String cleanLoai = null;

        if (loai != null && !loai.isBlank()) {
            String upperLoai = loai.trim().toUpperCase();
            if (!"NHOM".equals(upperLoai) && !"1ON1".equals(upperLoai)) {
                throw new IllegalArgumentException("Loại khóa học chỉ chấp nhận NHOM hoặc 1ON1");
            }
            cleanLoai = upperLoai;
        }

        return khoaHocRepository.searchPublicKhoaHoc(cleanKeyword, cleanLoai, pageable)
                .map(this::toPublicDto);
    }

    @Transactional(readOnly = true)
    public PublicKhoaHocDetailDto getPublicKhoaHocDetail(Integer khoaHocId) {
        KhoaHoc khoaHoc = khoaHocRepository.findById(khoaHocId)
                .filter(k -> Boolean.TRUE.equals(k.getTrangThai()))
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy khóa học hoặc khóa học đã ngừng mở"));

        List<PublicLopHocItemDto> lopDangMo = Collections.emptyList();
        if ("NHOM".equalsIgnoreCase(khoaHoc.getLoaiKhoaHoc())) {
            LocalDateTime now = LocalDateTime.now(VIETNAM_ZONE);
            List<LopHoc> openClasses = lopHocRepository.findOpenClassesByKhoaHocId(khoaHocId);
            lopDangMo = openClasses.stream()
                    .map(lop -> toLopHocItemDto(lop, now))
                    .toList();
        }

        return PublicKhoaHocDetailDto.builder()
                .khoaHocId(khoaHoc.getKhoaHocId())
                .tenKhoaHoc(khoaHoc.getTenKhoaHoc())
                .moTa(khoaHoc.getMoTa())
                .giaTien(khoaHoc.getGiaTien())
                .loaiKhoaHoc(khoaHoc.getLoaiKhoaHoc())
                .tongSoBuoi(khoaHoc.getTongSoBuoi())
                .thoiHanNgay(khoaHoc.getThoiHanNgay())
                .lopDangMo(lopDangMo)
                .build();
    }

    private PublicLopHocItemDto toLopHocItemDto(LopHoc lop, LocalDateTime now) {
        long activeCount = dangKyHocRepository.countActiveRegistrationsByLopHocId(lop.getLopHocId(), now);
        int conLai = Math.max(0, lop.getSoHocVienToiDa() - (int) activeCount);

        return PublicLopHocItemDto.builder()
                .lopHocId(lop.getLopHocId())
                .tenLop(lop.getTenLop())
                .ngayBatDau(lop.getNgayBatDau())
                .thuTrongTuan(lop.getThuTrongTuan())
                .gioBatDau(lop.getGioBatDau())
                .gioKetThuc(lop.getGioKetThuc())
                .tenHlv(lop.getHuanLuyenVien().getNguoiDung().getHoTen())
                .tenPhong(lop.getPhongTap().getTenPhong())
                .soHocVienToiDa(lop.getSoHocVienToiDa())
                .conLai(conLai)
                .build();
    }

    private PublicKhoaHocDto toPublicDto(KhoaHoc entity) {
        return PublicKhoaHocDto.builder()
                .khoaHocId(entity.getKhoaHocId())
                .tenKhoaHoc(entity.getTenKhoaHoc())
                .moTa(entity.getMoTa())
                .giaTien(entity.getGiaTien())
                .loaiKhoaHoc(entity.getLoaiKhoaHoc())
                .tongSoBuoi(entity.getTongSoBuoi())
                .thoiHanNgay(entity.getThoiHanNgay())
                .build();
    }
}