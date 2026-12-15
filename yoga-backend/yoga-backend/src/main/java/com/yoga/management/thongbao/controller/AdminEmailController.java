package com.yoga.management.thongbao.controller;

import com.yoga.management.thongbao.dto.GuiThongBaoEmailRequest;
import com.yoga.management.thongbao.dto.ThongBaoEmailResponse;
import com.yoga.management.thongbao.service.AdminEmailService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/email")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminEmailController {

    private final AdminEmailService adminEmailService;

    @GetMapping
    public ResponseEntity<Page<ThongBaoEmailResponse>> getDanhSach(
            @RequestParam(required = false) String trangThai,
            @RequestParam(required = false) String loaiThongBao,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(Math.max(1, size), 100));
        return ResponseEntity.ok(
                adminEmailService.layDanhSach(trangThai, loaiThongBao, keyword, pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ThongBaoEmailResponse> getChiTiet(@PathVariable Integer id) {
        return ResponseEntity.ok(adminEmailService.layChiTiet(id));
    }

    @PostMapping
    public ResponseEntity<ThongBaoEmailResponse> guiMoi(
            @Valid @RequestBody GuiThongBaoEmailRequest request) {
        return ResponseEntity.ok(adminEmailService.guiMoi(request));
    }

    @PostMapping("/{id}/gui-lai")
    public ResponseEntity<ThongBaoEmailResponse> guiLai(@PathVariable Integer id) {
        return ResponseEntity.ok(adminEmailService.guiLai(id));
    }
}
