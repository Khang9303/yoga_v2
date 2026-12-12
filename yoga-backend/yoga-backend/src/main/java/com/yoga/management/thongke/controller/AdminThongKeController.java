package com.yoga.management.thongke.controller;

import com.yoga.management.thongke.dto.DoanhThuKyItemResponse;
import com.yoga.management.thongke.dto.GiaoDichChoXacNhanItemResponse;
import com.yoga.management.thongke.dto.HoiVienMoiKyItemResponse;
import com.yoga.management.thongke.dto.LapDayLopItemResponse;
import com.yoga.management.thongke.dto.TongQuanThongKeResponse;
import com.yoga.management.thongke.dto.VanHanhThongKeResponse;
import com.yoga.management.thongke.service.ThongKeService;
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
@RequestMapping("/api/admin/thong-ke")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminThongKeController {

    private final ThongKeService thongKeService;

    @GetMapping("/tong-quan")
    public ResponseEntity<TongQuanThongKeResponse> getTongQuan(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate tuNgay,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate denNgay) {
        return ResponseEntity.ok(thongKeService.layTongQuan(tuNgay, denNgay));
    }

    @GetMapping("/doanh-thu")
    public ResponseEntity<List<DoanhThuKyItemResponse>> getDoanhThu(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate tuNgay,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate denNgay,
            @RequestParam(defaultValue = "ngay") String nhom) {
        return ResponseEntity.ok(thongKeService.layDoanhThuTheoKy(tuNgay, denNgay, nhom));
    }

    @GetMapping("/hoi-vien-moi")
    public ResponseEntity<List<HoiVienMoiKyItemResponse>> getHoiVienMoi(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate tuNgay,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate denNgay,
            @RequestParam(defaultValue = "ngay") String nhom) {
        return ResponseEntity.ok(thongKeService.layHoiVienMoiTheoKy(tuNgay, denNgay, nhom));
    }

    @GetMapping("/lap-day-lop")
    public ResponseEntity<List<LapDayLopItemResponse>> getLapDayLop() {
        return ResponseEntity.ok(thongKeService.layLapDayTheoLop());
    }

    @GetMapping("/giao-dich-cho-xac-nhan")
    public ResponseEntity<List<GiaoDichChoXacNhanItemResponse>> getGiaoDichChoXacNhan(
            @RequestParam(defaultValue = "5") int limit) {
        return ResponseEntity.ok(thongKeService.layGiaoDichChoXacNhanGanNhat(limit));
    }

    @GetMapping("/van-hanh")
    public ResponseEntity<VanHanhThongKeResponse> getVanHanh(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate tuNgay,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate denNgay) {
        return ResponseEntity.ok(thongKeService.layVanHanh(tuNgay, denNgay));
    }
}