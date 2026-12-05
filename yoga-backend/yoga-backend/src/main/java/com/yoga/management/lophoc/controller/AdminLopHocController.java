package com.yoga.management.lophoc.controller;

import com.yoga.management.lophoc.dto.AdminCreateLopHocRequest;

import com.yoga.management.lophoc.dto.LopHocResponse;
import com.yoga.management.lophoc.dto.UpdateTrangThaiLopRequest;
import com.yoga.management.lophoc.service.AdminLopHocService;
import com.yoga.management.lophoc.dto.AdminUpdateLopHocRequest;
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
@RequestMapping("/api/admin/lop-hoc")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminLopHocController {

    private final AdminLopHocService adminLopHocService;

    @GetMapping
    public ResponseEntity<Page<LopHocResponse>> getAll(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String trangThai,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(
                Math.max(0, page),
                Math.min(100, Math.max(1, size)),
                Sort.by(Sort.Direction.DESC, "lopHocId"));
        return ResponseEntity.ok(
                adminLopHocService.getDanhSachLopHoc(keyword, trangThai, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<LopHocResponse> getDetail(@PathVariable("id") Integer id) {
        return ResponseEntity.ok(adminLopHocService.getChiTietLopHoc(id));
    }

    @PostMapping
    public ResponseEntity<LopHocResponse> create(
            @Valid @RequestBody AdminCreateLopHocRequest request) {
        LopHocResponse created = adminLopHocService.createAndGenerateLopHoc(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PatchMapping("/{id}/trang-thai")
    public ResponseEntity<LopHocResponse> updateStatus(
            @PathVariable("id") Integer id,
            @Valid @RequestBody UpdateTrangThaiLopRequest request) {
        return ResponseEntity.ok(
                adminLopHocService.updateTrangThaiLop(id, request.getTrangThai()));
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<LopHocResponse> update(
            @PathVariable("id") Integer id,
            @Valid @RequestBody AdminUpdateLopHocRequest request) {
        return ResponseEntity.ok(adminLopHocService.updateLopHoc(id, request));
    }
}