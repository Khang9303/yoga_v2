package com.yoga.management.nguoidung.controller;

import com.yoga.management.nguoidung.dto.HlvPublicDetailDTO;
import com.yoga.management.nguoidung.dto.HlvPublicSummaryDTO;
import com.yoga.management.nguoidung.service.PublicHlvService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public/hlv")
@RequiredArgsConstructor
public class PublicHlvController {

    private final PublicHlvService publicHlvService;

    @GetMapping
    public ResponseEntity<List<HlvPublicSummaryDTO>> getDanhSachHlv() {
        return ResponseEntity.ok(publicHlvService.getDanhSachHlvCongKhai());
    }

    @GetMapping("/{id}")
    public ResponseEntity<HlvPublicDetailDTO> getChiTietHlv(@PathVariable("id") Integer id) {
        return ResponseEntity.ok(publicHlvService.getChiTietHlvCongKhai(id));
    }
}