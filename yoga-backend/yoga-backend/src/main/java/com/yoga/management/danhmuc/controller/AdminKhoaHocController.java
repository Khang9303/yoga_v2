package com.yoga.management.danhmuc.controller;

import com.yoga.management.danhmuc.dto.AdminKhoaHocRequest;
import com.yoga.management.danhmuc.dto.AdminKhoaHocResponse;
import com.yoga.management.danhmuc.dto.AdminKhoaHocTrangThaiRequest;
import com.yoga.management.danhmuc.service.AdminKhoaHocService;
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
@RequestMapping("/api/admin/khoa-hoc")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminKhoaHocController {

    private final AdminKhoaHocService adminKhoaHocService;

    @GetMapping
    public ResponseEntity<Page<AdminKhoaHocResponse>> getAll(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String loai,
            @RequestParam(required = false) Boolean trangThai,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(
                Math.max(0, page),
                Math.min(100, Math.max(1, size)),
                Sort.by(Sort.Direction.ASC, "khoaHocId"));
        return ResponseEntity.ok(
                adminKhoaHocService.getDanhSachKhoaHoc(keyword, loai, trangThai, pageable));
    }

    @PostMapping
    public ResponseEntity<AdminKhoaHocResponse> create(
            @Valid @RequestBody AdminKhoaHocRequest request) {
        AdminKhoaHocResponse created = adminKhoaHocService.createKhoaHoc(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<AdminKhoaHocResponse> update(
            @PathVariable("id") Integer id,
            @Valid @RequestBody AdminKhoaHocRequest request) {
        return ResponseEntity.ok(adminKhoaHocService.updateKhoaHoc(id, request));
    }

    @PatchMapping("/{id}/trang-thai")
    public ResponseEntity<AdminKhoaHocResponse> changeTrangThai(
            @PathVariable("id") Integer id,
            @Valid @RequestBody AdminKhoaHocTrangThaiRequest request) {
        return ResponseEntity.ok(
                adminKhoaHocService.updateTrangThai(id, request.getTrangThai()));
    }
}