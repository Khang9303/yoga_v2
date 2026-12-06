package com.yoga.management.dangky.controller;

import com.yoga.management.dangky.dto.DangKyLopRequest;
import com.yoga.management.dangky.dto.DangKyLopResponse;
import com.yoga.management.dangky.service.HocVienDangKyService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/hoc-vien")
@RequiredArgsConstructor
@PreAuthorize("hasRole('HOC_VIEN')")
public class HocVienDangKyController {

    private final HocVienDangKyService hocVienDangKyService;

    @PostMapping("/dang-ky-lop")
    public ResponseEntity<DangKyLopResponse> dangKyLop(
            @Valid @RequestBody DangKyLopRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(hocVienDangKyService.dangKyLopNhom(request));
    }

    @GetMapping("/dang-ky")
    public ResponseEntity<List<DangKyLopResponse>> getDanhSachDangKy() {
        return ResponseEntity.ok(hocVienDangKyService.getDanhSachDangKyCuaToi());
    }

    @GetMapping("/dang-ky/{id}")
    public ResponseEntity<DangKyLopResponse> getChiTietDangKy(@PathVariable Integer id) {
        return ResponseEntity.ok(hocVienDangKyService.getChiTietDangKy(id));
    }

    @PostMapping("/dang-ky/{id}/huy")
    public ResponseEntity<DangKyLopResponse> huyDangKy(@PathVariable Integer id) {
        return ResponseEntity.ok(hocVienDangKyService.huyDangKyChuaThanhToan(id));
    }
}