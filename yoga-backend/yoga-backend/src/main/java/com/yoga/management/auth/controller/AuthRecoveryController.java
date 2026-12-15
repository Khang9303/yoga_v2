package com.yoga.management.auth.controller;

import com.yoga.management.auth.dto.DatLaiMatKhauRequest;
import com.yoga.management.auth.dto.GuiLaiXacThucRequest;
import com.yoga.management.auth.dto.QuenMatKhauRequest;
import com.yoga.management.auth.service.AuthMailTokenService;
import jakarta.validation.Valid;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthRecoveryController {

    private final AuthMailTokenService authMailTokenService;

    @PostMapping("/gui-xac-thuc-email")
    public ResponseEntity<?> guiXacThucEmail(
            @Valid @RequestBody GuiLaiXacThucRequest request) {
        authMailTokenService.guiEmailXacThuc(request.getEmail());
        return ResponseEntity.ok(Map.of("message", "Đã gửi email xác thực (nếu tài khoản chưa xác thực)."));
    }

    @GetMapping("/xac-thuc-email")
    public ResponseEntity<?> xacThucEmail(@RequestParam("token") String token) {
        String msg = authMailTokenService.xacThucEmail(token);
        return ResponseEntity.ok(Map.of("message", msg));
    }

    @PostMapping("/quen-mat-khau")
    public ResponseEntity<?> quenMatKhau(
            @Valid @RequestBody QuenMatKhauRequest request) {
        authMailTokenService.guiEmailQuenMatKhau(request.getEmail());
        return ResponseEntity.ok(
                Map.of("message", "Nếu email tồn tại trong hệ thống, hướng dẫn đặt lại mật khẩu đã được gửi."));
    }

    @PostMapping("/dat-lai-mat-khau")
    public ResponseEntity<?> datLaiMatKhau(
            @Valid @RequestBody DatLaiMatKhauRequest request) {
        String msg = authMailTokenService.datLaiMatKhau(request.getToken(), request.getMatKhauMoi());
        return ResponseEntity.ok(Map.of("message", msg));
    }
}
