package com.yoga.management.danhmuc.controller;

import com.yoga.management.danhmuc.dto.AdminPhongTapRequest;
import com.yoga.management.danhmuc.dto.AdminPhongTapResponse;
import com.yoga.management.danhmuc.dto.AdminPhongTapTrangThaiRequest;
import com.yoga.management.danhmuc.service.AdminPhongTapService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/phong-tap")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminPhongTapController {

    private final AdminPhongTapService adminPhongTapService;

    @GetMapping
    public ResponseEntity<Page<AdminPhongTapResponse>> getAll(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) Boolean trangThai,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(
                Math.max(0, page),
                Math.min(100, Math.max(1, size)),
                Sort.by(Sort.Direction.ASC, "phongId"));
        return ResponseEntity.ok(
                adminPhongTapService.getDanhSachPhongTap(keyword, trangThai, pageable));
    }

    @PostMapping
    public ResponseEntity<AdminPhongTapResponse> create(
            @Valid @RequestBody AdminPhongTapRequest request) {
        AdminPhongTapResponse created = adminPhongTapService.createPhongTap(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<AdminPhongTapResponse> update(
            @PathVariable("id") Integer id,
            @Valid @RequestBody AdminPhongTapRequest request) {
        return ResponseEntity.ok(adminPhongTapService.updatePhongTap(id, request));
    }

    @PatchMapping("/{id}/trang-thai")
    public ResponseEntity<AdminPhongTapResponse> changeTrangThai(
            @PathVariable("id") Integer id,
            @Valid @RequestBody AdminPhongTapTrangThaiRequest request) {
        return ResponseEntity.ok(
                adminPhongTapService.updateTrangThai(id, request.getTrangThai()));
    }
}