//package com.yoga.management.danhmuc.controller;
//
//import com.yoga.management.danhmuc.dto.HuanLuyenVienPublicResponse;
//import com.yoga.management.danhmuc.dto.PhongTapPublicResponse;
//import com.yoga.management.danhmuc.dto.TrangChuPublicResponse;
//import com.yoga.management.danhmuc.service.PublicStudioService;
//import java.util.List;
//import lombok.RequiredArgsConstructor;
//import org.springframework.http.ResponseEntity;
//import org.springframework.web.bind.annotation.GetMapping;
//import org.springframework.web.bind.annotation.RequestMapping;
//import org.springframework.web.bind.annotation.RestController;
//
//@RestController
//@RequestMapping("/api/public")
//@RequiredArgsConstructor
//public class PublicStudioController {
//
//    private final PublicStudioService publicStudioService;
//
//    // KH.4: Danh sách Huấn luyện viên công khai
//    @GetMapping("/huan-luyen-vien")
//    public ResponseEntity<List<HuanLuyenVienPublicResponse>> getDanhSachHuanLuyenVien() {
//        return ResponseEntity.ok(publicStudioService.getAllHuanLuyenVien());
//    }
//
//    // KH.5: Danh sách Phòng tập công khai
//    @GetMapping("/phong-tap")
//    public ResponseEntity<List<PhongTapPublicResponse>> getDanhSachPhongTap() {
//        return ResponseEntity.ok(publicStudioService.getAllPhongTap());
//    }
//
//    // KH.6: Dữ liệu tổng hợp Trang chủ
//    @GetMapping("/trang-chu")
//    public ResponseEntity<TrangChuPublicResponse> getDuLieuTrangChu() {
//        return ResponseEntity.ok(publicStudioService.getDuLieuTrangChu());
//    }
//}