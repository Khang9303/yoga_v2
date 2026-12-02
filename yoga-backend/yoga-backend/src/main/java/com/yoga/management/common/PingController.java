package com.yoga.management.common;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.time.LocalDateTime;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
@Tag(name = "0. Hệ thống công khai", description = "Kiểm tra kết nối máy chủ và CSDL")
public class PingController {

    private final JdbcTemplate jdbcTemplate;

    @GetMapping("/ping")
    @Operation(summary = "Kiểm tra trạng thái Backend và SQL Server")
    public ResponseEntity<PingResponse> ping() {
        Integer dbCheck = jdbcTemplate.queryForObject("SELECT 1", Integer.class);
        PingResponse response = PingResponse.builder()
                .status("OK")
                .message("Kết nối Backend Phòng tập Yoga thành công!")
                .database((dbCheck != null && dbCheck == 1) ? "CONNECTED" : "DISCONNECTED")
                .timestamp(LocalDateTime.now())
                .build();
        return ResponseEntity.ok(response);
    }
}