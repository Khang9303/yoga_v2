package com.yoga.management.hocvien.controller;

import com.yoga.management.hocvien.dto.HocVienBuoiHocDanhGiaItemResponse;
import com.yoga.management.hocvien.dto.HocVienDanhGiaRequest;
import com.yoga.management.hocvien.dto.HocVienDanhGiaResponse;
import com.yoga.management.hocvien.dto.HocVienKhoaHocDanhGiaItemResponse;
import com.yoga.management.hocvien.service.HocVienDanhGiaService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/hoc-vien/danh-gia")
@RequiredArgsConstructor
@PreAuthorize("hasRole('HOC_VIEN')")
public class HocVienDanhGiaController {

    private final HocVienDanhGiaService hocVienDanhGiaService;

    @GetMapping
    public ResponseEntity<List<HocVienDanhGiaResponse>> getDanhGiaCuaToi() {
        return ResponseEntity.ok(hocVienDanhGiaService.getDanhGiaCuaToi());
    }

    @GetMapping("/buoi-hoc-du-dieu-kien")
    public ResponseEntity<List<HocVienBuoiHocDanhGiaItemResponse>> getBuoiHocDuDieuKien() {
        return ResponseEntity.ok(hocVienDanhGiaService.getBuoiHocDuDieuKienDanhGia());
    }

    @GetMapping("/khoa-hoc-du-dieu-kien")
    public ResponseEntity<List<HocVienKhoaHocDanhGiaItemResponse>> getKhoaHocDuDieuKien() {
        return ResponseEntity.ok(hocVienDanhGiaService.getKhoaHocDuDieuKienDanhGia());
    }

    @PostMapping
    public ResponseEntity<HocVienDanhGiaResponse> taoDanhGia(
            @Valid @RequestBody HocVienDanhGiaRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(hocVienDanhGiaService.taoDanhGia(request));
    }
}