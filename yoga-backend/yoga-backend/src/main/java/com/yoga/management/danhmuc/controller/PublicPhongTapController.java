package com.yoga.management.danhmuc.controller;

import com.yoga.management.danhmuc.dto.PublicPhongTapDto;
import com.yoga.management.danhmuc.service.PublicPhongTapService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public/phong-tap")
@RequiredArgsConstructor
public class PublicPhongTapController {

    private final PublicPhongTapService publicPhongTapService;

    @GetMapping
    public ResponseEntity<List<PublicPhongTapDto>> getDanhSachPhongTap() {
        return ResponseEntity.ok(publicPhongTapService.getDanhSachPhongTapSanSang());
    }
}