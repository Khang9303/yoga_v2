package com.yoga.management.danhmuc.service;

import com.yoga.management.common.exception.ResourceNotFoundException;
import com.yoga.management.danhmuc.dto.AdminPhongTapRequest;
import com.yoga.management.danhmuc.dto.AdminPhongTapResponse;
import com.yoga.management.danhmuc.entity.PhongTap;
import com.yoga.management.danhmuc.repository.PhongTapRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AdminPhongTapService {

    private final PhongTapRepository phongTapRepository;

    @Transactional(readOnly = true)
    public Page<AdminPhongTapResponse> getDanhSachPhongTap(
            String keyword, Boolean trangThai, Pageable pageable) {
        String cleanKeyword = (keyword != null) ? keyword.trim() : null;

        return phongTapRepository.searchAdminPhongTap(cleanKeyword, trangThai, pageable)
                .map(phong -> toResponse(phong, null));
    }

    @Transactional
    public AdminPhongTapResponse createPhongTap(AdminPhongTapRequest request) {
        PhongTap phong = PhongTap.builder()
                .tenPhong(request.getTenPhong().trim())
                .sucChua(request.getSucChua())
                .moTa(request.getMoTa() != null ? request.getMoTa().trim() : null)
                .trangThai(request.getTrangThai() != null ? request.getTrangThai() : true)
                .build();

        PhongTap saved = phongTapRepository.save(phong);
        return toResponse(saved, null);
    }

    @Transactional
    public AdminPhongTapResponse updatePhongTap(Integer phongId, AdminPhongTapRequest request) {
        PhongTap phong = findPhongOrThrow(phongId);

        boolean nextTrangThai = request.getTrangThai() != null
                ? request.getTrangThai()
                : Boolean.TRUE.equals(phong.getTrangThai());

        phong.setTenPhong(request.getTenPhong().trim());
        phong.setSucChua(request.getSucChua());
        phong.setMoTa(request.getMoTa() != null ? request.getMoTa().trim() : null);
        phong.setTrangThai(nextTrangThai);

        PhongTap saved = phongTapRepository.save(phong);
        return toResponse(saved, null);
    }

    @Transactional
    public AdminPhongTapResponse updateTrangThai(Integer phongId, boolean trangThaiMoi) {
        PhongTap phong = findPhongOrThrow(phongId);
        phong.setTrangThai(trangThaiMoi);
        PhongTap saved = phongTapRepository.save(phong);
        return toResponse(saved, null);
    }

    private PhongTap findPhongOrThrow(Integer phongId) {
        return phongTapRepository.findById(phongId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy phòng tập với mã: " + phongId));
    }

    private AdminPhongTapResponse toResponse(PhongTap phong, String warning) {
        return AdminPhongTapResponse.builder()
                .phongId(phong.getPhongId())
                .tenPhong(phong.getTenPhong())
                .sucChua(phong.getSucChua())
                .moTa(phong.getMoTa())
                .trangThai(phong.getTrangThai())
                .soBuoiHocSapToi(0L)
                .canhBao(warning)
                .build();
    }
}