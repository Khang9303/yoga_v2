package com.yoga.management.danhmuc.service;

import com.yoga.management.common.exception.ResourceNotFoundException;
import com.yoga.management.danhmuc.dto.AdminKhoaHocRequest;
import com.yoga.management.danhmuc.dto.AdminKhoaHocResponse;
import com.yoga.management.danhmuc.entity.KhoaHoc;
import com.yoga.management.danhmuc.repository.KhoaHocRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AdminKhoaHocService {

    private final KhoaHocRepository khoaHocRepository;

    @Transactional(readOnly = true)
    public Page<AdminKhoaHocResponse> getDanhSachKhoaHoc(
            String keyword, String loai, Boolean trangThai, Pageable pageable) {
        String cleanKeyword = (keyword != null) ? keyword.trim() : null;
        String cleanLoai = (loai != null && !loai.isBlank()) ? loai.trim().toUpperCase() : null;

        return khoaHocRepository.searchAdminKhoaHoc(cleanKeyword, cleanLoai, trangThai, pageable)
                .map(this::toResponse);
    }

    @Transactional
    public AdminKhoaHocResponse createKhoaHoc(AdminKhoaHocRequest request) {
        KhoaHoc entity = KhoaHoc.builder()
                .tenKhoaHoc(request.getTenKhoaHoc().trim())
                .moTa(normalizeText(request.getMoTa()))
                .giaTien(request.getGiaTien())
                .loaiKhoaHoc(request.getLoaiKhoaHoc().trim().toUpperCase())
                .tongSoBuoi(request.getTongSoBuoi())
                .thoiHanNgay(request.getThoiHanNgay())
                .trangThai(request.getTrangThai() != null ? request.getTrangThai() : true)
                .build();

        return toResponse(khoaHocRepository.save(entity));
    }

    @Transactional
    public AdminKhoaHocResponse updateKhoaHoc(Integer khoaHocId, AdminKhoaHocRequest request) {
        KhoaHoc entity = findOrThrow(khoaHocId);

        entity.setTenKhoaHoc(request.getTenKhoaHoc().trim());
        entity.setMoTa(normalizeText(request.getMoTa()));
        entity.setGiaTien(request.getGiaTien());
        entity.setLoaiKhoaHoc(request.getLoaiKhoaHoc().trim().toUpperCase());
        entity.setTongSoBuoi(request.getTongSoBuoi());
        entity.setThoiHanNgay(request.getThoiHanNgay());
        if (request.getTrangThai() != null) {
            entity.setTrangThai(request.getTrangThai());
        }

        return toResponse(khoaHocRepository.save(entity));
    }

    @Transactional
    public AdminKhoaHocResponse updateTrangThai(Integer khoaHocId, boolean trangThaiMoi) {
        KhoaHoc entity = findOrThrow(khoaHocId);
        entity.setTrangThai(trangThaiMoi);
        return toResponse(khoaHocRepository.save(entity));
    }

    private KhoaHoc findOrThrow(Integer khoaHocId) {
        return khoaHocRepository.findById(khoaHocId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy khóa học với mã: " + khoaHocId));
    }

    private String normalizeText(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private AdminKhoaHocResponse toResponse(KhoaHoc entity) {
        return AdminKhoaHocResponse.builder()
                .khoaHocId(entity.getKhoaHocId())
                .tenKhoaHoc(entity.getTenKhoaHoc())
                .moTa(entity.getMoTa())
                .giaTien(entity.getGiaTien())
                .loaiKhoaHoc(entity.getLoaiKhoaHoc())
                .tongSoBuoi(entity.getTongSoBuoi())
                .thoiHanNgay(entity.getThoiHanNgay())
                .trangThai(entity.getTrangThai())
                .build();
    }
}