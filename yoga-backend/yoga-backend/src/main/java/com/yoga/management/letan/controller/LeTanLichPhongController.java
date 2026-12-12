package com.yoga.management.letan.controller;

import com.yoga.management.letan.dto.LeTanLichBuoiHocResponse;
import com.yoga.management.letan.dto.LeTanPhongTrongResponse;
import com.yoga.management.letan.service.LeTanLichPhongService;
import java.time.LocalDate;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/le-tan")
@RequiredArgsConstructor
@PreAuthorize("hasRole('LE_TAN')")
public class LeTanLichPhongController {

    private final LeTanLichPhongService leTanLichPhongService;

    @GetMapping("/lich")
    public ResponseEntity<List<LeTanLichBuoiHocResponse>> getLichToanPhongTap(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) String loaiLich,
            @RequestParam(required = false) Integer hlvId,
            @RequestParam(required = false) Integer phongId) {
        return ResponseEntity.ok(
                leTanLichPhongService.getLichToanPhongTap(from, to, loaiLich, hlvId, phongId));
    }

    @GetMapping("/phong-trong")
    public ResponseEntity<List<LeTanPhongTrongResponse>> getPhongTrong(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate ngay,
            @RequestParam String gioBatDau,
            @RequestParam String gioKetThuc,
            @RequestParam(required = false, defaultValue = "1") Integer soNguoi) {
        return ResponseEntity.ok(
                leTanLichPhongService.getPhongTrong(ngay, gioBatDau, gioKetThuc, soNguoi));
    }
}