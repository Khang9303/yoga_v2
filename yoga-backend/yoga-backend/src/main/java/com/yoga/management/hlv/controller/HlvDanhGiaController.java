package com.yoga.management.hlv.controller;

import com.yoga.management.hlv.dto.HlvDanhGiaTongQuanResponse;
import com.yoga.management.hlv.service.HlvDanhGiaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/hlv")
@RequiredArgsConstructor
@PreAuthorize("hasRole('HLV')")
public class HlvDanhGiaController {

    private final HlvDanhGiaService hlvDanhGiaService;

    @GetMapping("/me/danh-gia")
    public ResponseEntity<HlvDanhGiaTongQuanResponse> getDanhGiaCuaToi(
            @RequestParam(required = false) Integer soSao) {
        return ResponseEntity.ok(hlvDanhGiaService.getDanhGiaCuaToi(soSao));
    }
}