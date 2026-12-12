package com.yoga.management.lophoc.controller;

import com.yoga.management.lophoc.dto.AdminDieuChinhBuoiHocRequest;
import com.yoga.management.lophoc.dto.AdminDieuChinhBuoiHocResponse;
import com.yoga.management.lophoc.dto.BuoiHocResponse;
import com.yoga.management.lophoc.service.AdminLichHocService;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/buoi-hoc")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminLichHocController {

    private final AdminLichHocService adminLichHocService;

    @GetMapping
    public ResponseEntity<List<BuoiHocResponse>> getLichAdmin(
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate tuNgay,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate denNgay,
            @RequestParam(required = false) Integer hlvId,
            @RequestParam(required = false) Integer phongId,
            @RequestParam(required = false) Integer khoaHocId) {
        return ResponseEntity.ok(
                adminLichHocService.getLichAdmin(
                        tuNgay, denNgay, hlvId, phongId, khoaHocId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AdminDieuChinhBuoiHocResponse> dieuChinhBuoiHoc(
            @PathVariable("id") Integer id,
            @Valid @RequestBody AdminDieuChinhBuoiHocRequest request) {
        return ResponseEntity.ok(adminLichHocService.dieuChinhBuoiHoc(id, request));
    }
}