package com.yoga.management.danhmuc.controller;

import com.yoga.management.danhmuc.dto.PublicKhoaHocDetailDto;
import com.yoga.management.danhmuc.dto.PublicKhoaHocDto;
import com.yoga.management.danhmuc.service.PublicDanhMucService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
@Tag(name = "2. Danh mục công khai", description = "Xem thông tin khóa học, huấn luyện viên và phòng tập")
public class PublicDanhMucController {

    private final PublicDanhMucService publicDanhMucService;

    @GetMapping("/khoa-hoc")
    @Operation(summary = "Lấy danh sách khóa học đang mở (tìm theo tên, lọc loại, phân trang)")
    public ResponseEntity<Page<PublicKhoaHocDto>> getKhoaHoc(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String loai,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "9") int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 50);
        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by("khoaHocId").ascending());
        return ResponseEntity.ok(publicDanhMucService.getPublicKhoaHoc(keyword, loai, pageable));
    }

    @GetMapping("/khoa-hoc/{id}")
    @Operation(summary = "Lấy chi tiết khóa học kèm danh sách lớp đang mở và số chỗ trống")
    public ResponseEntity<PublicKhoaHocDetailDto> getKhoaHocDetail(@PathVariable Integer id) {
        return ResponseEntity.ok(publicDanhMucService.getPublicKhoaHocDetail(id));
    }
}