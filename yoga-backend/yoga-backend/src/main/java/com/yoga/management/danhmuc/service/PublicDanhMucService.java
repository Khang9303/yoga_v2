package com.yoga.management.danhmuc.service;

import com.yoga.management.danhmuc.dto.PublicKhoaHocDto;
import com.yoga.management.danhmuc.entity.KhoaHoc;
import com.yoga.management.danhmuc.repository.KhoaHocRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class PublicDanhMucService {

    private final KhoaHocRepository khoaHocRepository;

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