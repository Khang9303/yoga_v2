package com.yoga.management.hlv.controller;

import com.yoga.management.hlv.dto.HlvLichDayResponse;
import com.yoga.management.hlv.service.HlvLichDayService;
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
@RequestMapping("/api/hlv")
@RequiredArgsConstructor
@PreAuthorize("hasRole('HLV')")
public class HlvLichDayController {

    private final HlvLichDayService hlvLichDayService;

    @GetMapping("/lich-day")
    public ResponseEntity<List<HlvLichDayResponse>> getLichDay(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) String loaiLich,
            @RequestParam(required = false) String trangThai) {
        return ResponseEntity.ok(
                hlvLichDayService.getLichDayCuaToi(from, to, loaiLich, trangThai));
    }
}