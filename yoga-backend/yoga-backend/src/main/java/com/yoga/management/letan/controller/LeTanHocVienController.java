package com.yoga.management.letan.controller;

import com.yoga.management.letan.dto.LeTanHocVienResponse;
import com.yoga.management.letan.dto.LeTanTaoHocVienRequest;
import com.yoga.management.letan.dto.LeTanTaoHocVienResponse;
import com.yoga.management.letan.service.LeTanHocVienService;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/le-tan/hoc-vien")
@RequiredArgsConstructor
@PreAuthorize("hasRole('LE_TAN')")
public class LeTanHocVienController {

    private final LeTanHocVienService leTanHocVienService;

    @GetMapping
    public ResponseEntity<List<LeTanHocVienResponse>> traCuuHocVien(
            @RequestParam(value = "keyword", required = false, defaultValue = "") String keyword) {
        return ResponseEntity.ok(leTanHocVienService.traCuuHocVien(keyword));
    }

    @PostMapping
    public ResponseEntity<LeTanTaoHocVienResponse> taoHocVienTaiQuay(
            @Valid @RequestBody LeTanTaoHocVienRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(leTanHocVienService.taoHocVienTaiQuay(request));
    }
}