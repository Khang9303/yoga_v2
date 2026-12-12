package com.yoga.management.letan.controller;

import com.yoga.management.letan.dto.LeTanThuTienRequest;
import com.yoga.management.letan.dto.LeTanThuTienResponse;
import com.yoga.management.letan.service.LeTanThuTienService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/le-tan/thanh-toan")
@RequiredArgsConstructor
@PreAuthorize("hasRole('LE_TAN')")
public class LeTanThuTienController {

    private final LeTanThuTienService leTanThuTienService;

    @PostMapping
    public ResponseEntity<LeTanThuTienResponse> thuTienTaiQuay(
            @Valid @RequestBody LeTanThuTienRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(leTanThuTienService.thuTienTaiQuay(request));
    }
}