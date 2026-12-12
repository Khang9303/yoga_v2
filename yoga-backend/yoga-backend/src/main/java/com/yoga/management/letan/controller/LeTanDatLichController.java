package com.yoga.management.letan.controller;

import com.yoga.management.dangky.dto.DangKyLopResponse;
import com.yoga.management.hocvien.dto.DatLich1On1Response;
import com.yoga.management.letan.dto.LeTanDangKyLopRequest;
import com.yoga.management.letan.dto.LeTanDatLich1On1Request;
import com.yoga.management.letan.service.LeTanDatLichService;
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
@RequestMapping("/api/le-tan")
@RequiredArgsConstructor
@PreAuthorize("hasRole('LE_TAN')")
public class LeTanDatLichController {

    private final LeTanDatLichService leTanDatLichService;

    @PostMapping("/dang-ky-lop")
    public ResponseEntity<DangKyLopResponse> dangKyLopTaiQuay(
            @Valid @RequestBody LeTanDangKyLopRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(leTanDatLichService.dangKyLopTaiQuay(request));
    }

    @PostMapping("/dat-lich-1on1")
    public ResponseEntity<DatLich1On1Response> datLich1On1TaiQuay(
            @Valid @RequestBody LeTanDatLich1On1Request request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(leTanDatLichService.datLich1On1TaiQuay(request));
    }
}