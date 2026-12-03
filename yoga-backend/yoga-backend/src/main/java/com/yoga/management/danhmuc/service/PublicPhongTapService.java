package com.yoga.management.danhmuc.service;

import com.yoga.management.danhmuc.dto.PublicPhongTapDto;
import com.yoga.management.danhmuc.entity.PhongTap;
import com.yoga.management.danhmuc.repository.PhongTapRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PublicPhongTapService {

    private final PhongTapRepository phongTapRepository;

    public List<PublicPhongTapDto> getDanhSachPhongTapSanSang() {
        return phongTapRepository.findByTrangThaiTrueOrderByPhongIdAsc()
                .stream()
                .map(this::toPublicDto)
                .toList();
    }

    private PublicPhongTapDto toPublicDto(PhongTap entity) {
        return PublicPhongTapDto.builder()
                .phongId(entity.getPhongId())
                .tenPhong(entity.getTenPhong())
                .sucChua(entity.getSucChua())
                .moTa(entity.getMoTa())
                .build();
    }
}