package com.yoga.management.hocvien.controller;

import com.yoga.management.hocvien.dto.HocVienDiemDanhItemResponse;
import com.yoga.management.hocvien.dto.HocVienGoiTapResponse;
import com.yoga.management.hocvien.dto.HocVienLichBuoiResponse;
import com.yoga.management.hocvien.service.HocVienLichGoiService;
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
@RequestMapping("/api/hoc-vien")
@RequiredArgsConstructor
@PreAuthorize("hasRole('HOC_VIEN')")
public class HocVienLichGoiController {

    private final HocVienLichGoiService hocVienLichGoiService;

    @GetMapping("/lich")
    public ResponseEntity<List<HocVienLichBuoiResponse>> getLich(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate) {
        return ResponseEntity.ok(hocVienLichGoiService.getThoiKhoaBieu(fromDate, toDate));
    }

    @GetMapping("/goi-cua-toi")
    public ResponseEntity<List<HocVienGoiTapResponse>> getGoiCuaToi() {
        return ResponseEntity.ok(hocVienLichGoiService.getGoiTapCuaToi());
    }

    @GetMapping("/diem-danh")
    public ResponseEntity<List<HocVienDiemDanhItemResponse>> getLichSuDiemDanh() {
        return ResponseEntity.ok(hocVienLichGoiService.getLichSuDiemDanh());
    }
}