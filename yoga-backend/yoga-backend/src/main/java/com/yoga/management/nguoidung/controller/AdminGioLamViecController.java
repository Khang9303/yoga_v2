package com.yoga.management.nguoidung.controller;

import com.yoga.management.nguoidung.dto.AdminGioLamViecRequest;
import com.yoga.management.nguoidung.dto.AdminGioLamViecResponse;
import com.yoga.management.nguoidung.dto.AdminGioLamViecTrangThaiRequest;
import com.yoga.management.nguoidung.service.AdminGioLamViecService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/hlv/{hlvId}/gio-lam-viec")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminGioLamViecController {

    private final AdminGioLamViecService adminGioLamViecService;

    @GetMapping
    public ResponseEntity<List<AdminGioLamViecResponse>> getAll(
            @PathVariable("hlvId") Integer hlvId) {
        return ResponseEntity.ok(adminGioLamViecService.getDanhSachGioLamViec(hlvId));
    }

    @PostMapping
    public ResponseEntity<AdminGioLamViecResponse> create(
            @PathVariable("hlvId") Integer hlvId,
            @Valid @RequestBody AdminGioLamViecRequest request) {
        AdminGioLamViecResponse created =
                adminGioLamViecService.createGioLamViec(hlvId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{ranhId}")
    public ResponseEntity<AdminGioLamViecResponse> update(
            @PathVariable("hlvId") Integer hlvId,
            @PathVariable("ranhId") Integer ranhId,
            @Valid @RequestBody AdminGioLamViecRequest request) {
        return ResponseEntity.ok(
                adminGioLamViecService.updateGioLamViec(hlvId, ranhId, request));
    }

    @PatchMapping("/{ranhId}/trang-thai")
    public ResponseEntity<AdminGioLamViecResponse> changeTrangThai(
            @PathVariable("hlvId") Integer hlvId,
            @PathVariable("ranhId") Integer ranhId,
            @Valid @RequestBody AdminGioLamViecTrangThaiRequest request) {
        return ResponseEntity.ok(
                adminGioLamViecService.updateTrangThai(
                        hlvId, ranhId, request.getTrangThai()));
    }

    @DeleteMapping("/{ranhId}")
    public ResponseEntity<Void> delete(
            @PathVariable("hlvId") Integer hlvId,
            @PathVariable("ranhId") Integer ranhId) {
        adminGioLamViecService.deleteGioLamViec(hlvId, ranhId);
        return ResponseEntity.noContent().build();
    }
}