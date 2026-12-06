package com.yoga.management.nguoidung.controller;

import com.yoga.management.nguoidung.dto.DoiMatKhauRequest;
import com.yoga.management.nguoidung.dto.HocVienHoSoResponse;
import com.yoga.management.nguoidung.dto.UpdateHocVienHoSoRequest;
import com.yoga.management.nguoidung.service.HocVienHoSoService;
import jakarta.validation.Valid;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/hoc-vien/me/ho-so")
@RequiredArgsConstructor
@PreAuthorize("hasRole('HOC_VIEN')")
public class HocVienHoSoController {

    private final HocVienHoSoService hocVienHoSoService;

    @GetMapping
    public ResponseEntity<HocVienHoSoResponse> getHoSo() {
        return ResponseEntity.ok(hocVienHoSoService.getHoSoCuaToi());
    }

    @PutMapping
    public ResponseEntity<HocVienHoSoResponse> updateHoSo(
            @Valid @RequestBody UpdateHocVienHoSoRequest request) {
        return ResponseEntity.ok(hocVienHoSoService.capNhatHoSoCuaToi(request));
    }

    @PutMapping("/mat-khau")
    public ResponseEntity<?> doiMatKhau(
            @Valid @RequestBody DoiMatKhauRequest request) {
        hocVienHoSoService.doiMatKhau(request);
        return ResponseEntity.ok(Map.of("message", "Đổi mật khẩu thành công"));
    }
}