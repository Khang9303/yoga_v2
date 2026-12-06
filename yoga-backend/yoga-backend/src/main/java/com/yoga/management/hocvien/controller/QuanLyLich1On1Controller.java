package com.yoga.management.hocvien.controller;

import com.yoga.management.hocvien.dto.DatLich1On1Response;
import com.yoga.management.hocvien.dto.DoiLich1On1Request;
import com.yoga.management.hocvien.service.QuanLyLich1On1Service;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/hoc-vien/dat-lich")
@RequiredArgsConstructor
public class QuanLyLich1On1Controller {

    private final QuanLyLich1On1Service quanLyLich1On1Service;

    @PostMapping("/{id}/huy")
    public ResponseEntity<DatLich1On1Response> huyLich1On1(@PathVariable("id") Integer id) {
        return ResponseEntity.ok(quanLyLich1On1Service.huyLich1On1(id));
    }

    @PostMapping("/{id}/doi-lich")
    public ResponseEntity<DatLich1On1Response> doiLich1On1(
            @PathVariable("id") Integer id,
            @Valid @RequestBody DoiLich1On1Request request) {
        return ResponseEntity.ok(quanLyLich1On1Service.doiLich1On1(id, request));
    }
}