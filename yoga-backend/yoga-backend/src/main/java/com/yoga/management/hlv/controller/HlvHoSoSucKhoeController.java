package com.yoga.management.hlv.controller;

import com.yoga.management.hlv.dto.HlvHoSoSucKhoeResponse;
import com.yoga.management.hlv.service.HlvHoSoSucKhoeService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/hlv")
@RequiredArgsConstructor
@PreAuthorize("hasRole('HLV')")
public class HlvHoSoSucKhoeController {

    private final HlvHoSoSucKhoeService hlvHoSoSucKhoeService;

    @GetMapping("/ho-so-suc-khoe")
    public ResponseEntity<List<HlvHoSoSucKhoeResponse>> getDanhSachDuocChiaSe() {
        return ResponseEntity.ok(hlvHoSoSucKhoeService.getDanhSachHoSoDuocChiaSe());
    }

    @GetMapping("/hoc-vien/{hocVienId}/ho-so-suc-khoe")
    public ResponseEntity<HlvHoSoSucKhoeResponse> getHoSoSucKhoeHocVien(
            @PathVariable Integer hocVienId) {
        return ResponseEntity.ok(hlvHoSoSucKhoeService.getHoSoSucKhoeHocVien(hocVienId));
    }
}