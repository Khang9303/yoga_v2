package com.yoga.management.thanhtoan.controller;

import com.yoga.management.thanhtoan.dto.HocVienHoaDonResponse;
import com.yoga.management.thanhtoan.service.ThanhToanHoaDonService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/hoc-vien/hoa-don")
@RequiredArgsConstructor
@PreAuthorize("hasRole('HOC_VIEN')")
public class HocVienHoaDonController {

    private final ThanhToanHoaDonService thanhToanHoaDonService;

    @GetMapping
    public ResponseEntity<List<HocVienHoaDonResponse>> getDanhSachHoaDon() {
        return ResponseEntity.ok(thanhToanHoaDonService.getGiaoDichVaHoaDonCuaToi());
    }
}