package com.yoga.management.thanhtoan.controller;

import com.yoga.management.thanhtoan.dto.StaffThanhToanResponse;
import com.yoga.management.thanhtoan.dto.TuChoiThanhToanRequest;
import com.yoga.management.thanhtoan.dto.XacNhanThanhToanRequest;
import com.yoga.management.thanhtoan.service.ThanhToanHoaDonService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/staff/thanh-toan")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'LE_TAN')")
public class StaffThanhToanController {

    private final ThanhToanHoaDonService thanhToanHoaDonService;

    @GetMapping
    public ResponseEntity<List<StaffThanhToanResponse>> getDanhSach(
            @RequestParam(required = false) String trangThai,
            @RequestParam(required = false) String keyword) {
        return ResponseEntity.ok(
                thanhToanHoaDonService.getDanhSachThanhToanStaff(trangThai, keyword));
    }

    @PostMapping("/{id}/xac-nhan")
    public ResponseEntity<StaffThanhToanResponse> xacNhan(
            @PathVariable Integer id,
            @Valid @RequestBody(required = false) XacNhanThanhToanRequest request) {
        return ResponseEntity.ok(thanhToanHoaDonService.xacNhanThanhToan(id, request));
    }

    @PostMapping("/{id}/tu-choi")
    public ResponseEntity<StaffThanhToanResponse> tuChoi(
            @PathVariable Integer id,
            @Valid @RequestBody(required = false) TuChoiThanhToanRequest request) {
        return ResponseEntity.ok(thanhToanHoaDonService.tuChoiThanhToan(id, request));
    }
}