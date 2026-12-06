package com.yoga.management.hocvien.controller;

import com.yoga.management.hocvien.dto.DatLich1On1Request;
import com.yoga.management.hocvien.dto.DatLich1On1Response;
import com.yoga.management.hocvien.dto.KhungGioRanhResponse;
import com.yoga.management.hocvien.service.DatLich1On1Service;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class DatLich1On1Controller {

    private final DatLich1On1Service datLich1On1Service;

    @GetMapping("/api/public/hlv/{id}/khung-gio-ranh")
    public ResponseEntity<List<KhungGioRanhResponse>> getKhungGioRanh(
            @PathVariable("id") Integer hlvId,
            @RequestParam("ngay") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate ngay,
            @RequestParam(value = "doDaiPhut", required = false, defaultValue = "60") Integer doDaiPhut) {
        return ResponseEntity.ok(datLich1On1Service.getKhungGioRanh(hlvId, ngay, doDaiPhut));
    }

    @PostMapping("/api/hoc-vien/dat-lich-1on1")
    public ResponseEntity<DatLich1On1Response> datLich1On1(
            @Valid @RequestBody DatLich1On1Request request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(datLich1On1Service.datLich1On1(request));
    }
}