package com.yoga.management.nguoidung.controller;

import com.yoga.management.nguoidung.dto.AdminCreateNhanSuRequest;
import com.yoga.management.nguoidung.dto.AdminKhoaTaiKhoanRequest;
import com.yoga.management.nguoidung.dto.AdminNguoiDungResponse;
import com.yoga.management.nguoidung.dto.AdminResetMatKhauRequest;
import com.yoga.management.nguoidung.dto.AdminUpdateNguoiDungRequest;
import com.yoga.management.nguoidung.service.AdminNguoiDungService;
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
@RequestMapping("/api/admin/nguoi-dung")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminNguoiDungController {

    private final AdminNguoiDungService adminNguoiDungService;

    @GetMapping
    public ResponseEntity<Page<AdminNguoiDungResponse>> getAll(
            @RequestParam(required = false) String vaiTro,
            @RequestParam(required = false) Boolean trangThai,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(
                Math.max(0, page),
                Math.min(100, Math.max(1, size)),
                Sort.by(Sort.Direction.ASC, "nguoiDungId"));
        return ResponseEntity.ok(
                adminNguoiDungService.getDanhSachNguoiDung(vaiTro, trangThai, keyword, pageable));
    }

    @PostMapping
    public ResponseEntity<AdminNguoiDungResponse> createNhanSu(
            @Valid @RequestBody AdminCreateNhanSuRequest request) {
        AdminNguoiDungResponse created = adminNguoiDungService.createNhanSu(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}")
    public ResponseEntity<AdminNguoiDungResponse> updateNguoiDung(
            @PathVariable("id") Integer id,
            @Valid @RequestBody AdminUpdateNguoiDungRequest request) {
        return ResponseEntity.ok(adminNguoiDungService.updateNguoiDung(id, request));
    }

    @PatchMapping("/{id}/khoa")
    public ResponseEntity<AdminNguoiDungResponse> updateKhoa(
            @PathVariable("id") Integer id,
            @Valid @RequestBody AdminKhoaTaiKhoanRequest request) {
        return ResponseEntity.ok(
                adminNguoiDungService.updateKhoaTaiKhoan(id, request.getTrangThai()));
    }

    @PatchMapping("/{id}/mat-khau")
    public ResponseEntity<Void> resetMatKhau(
            @PathVariable("id") Integer id,
            @Valid @RequestBody AdminResetMatKhauRequest request) {
        adminNguoiDungService.resetMatKhau(id, request.getMatKhauMoi());
        return ResponseEntity.ok().build();
    }
}