package com.yoga.management.hlv.controller;

import com.yoga.management.hlv.dto.HlvDiemDanhRequest;
import com.yoga.management.hlv.dto.HlvDiemDanhResponse;
import com.yoga.management.hlv.service.HlvDiemDanhService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/hlv/buoi-hoc/{buoiHocId}/diem-danh")
@RequiredArgsConstructor
@PreAuthorize("hasRole('HLV')")
public class HlvDiemDanhController {

    private final HlvDiemDanhService hlvDiemDanhService;

    @PostMapping
    public ResponseEntity<HlvDiemDanhResponse> taoDiemDanh(
            @PathVariable Integer buoiHocId,
            @Valid @RequestBody HlvDiemDanhRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(hlvDiemDanhService.taoDiemDanh(buoiHocId, request));
    }

    @PutMapping
    public ResponseEntity<HlvDiemDanhResponse> capNhatDiemDanh(
            @PathVariable Integer buoiHocId,
            @Valid @RequestBody HlvDiemDanhRequest request) {
        return ResponseEntity.ok(hlvDiemDanhService.capNhatDiemDanh(buoiHocId, request));
    }
}