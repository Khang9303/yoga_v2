//package com.yoga.management.danhmuc.service;
//
//import com.yoga.management.danhmuc.dto.HuanLuyenVienPublicResponse;
//import com.yoga.management.danhmuc.dto.PhongTapPublicResponse;
//import com.yoga.management.danhmuc.dto.TrangChuPublicResponse;
//import com.yoga.management.danhmuc.entity.PhongTap;
//import com.yoga.management.danhmuc.repository.KhoaHocRepository;
//import com.yoga.management.danhmuc.repository.PhongTapRepository;
//import com.yoga.management.nguoidung.entity.HuanLuyenVien;
//import com.yoga.management.nguoidung.repository.HuanLuyenVienRepository;
//import java.util.List;
//import lombok.RequiredArgsConstructor;
//import org.springframework.stereotype.Service;
//import org.springframework.transaction.annotation.Transactional;
//
//@Service
//@RequiredArgsConstructor
//public class PublicStudioService {
//
//    private final HuanLuyenVienRepository huanLuyenVienRepository;
//    private final PhongTapRepository phongTapRepository;
//    private final KhoaHocRepository khoaHocRepository;
//
//    @Transactional(readOnly = true)
//    public List<HuanLuyenVienPublicResponse> getAllHuanLuyenVien() {
//        return huanLuyenVienRepository.findAll()
//                .stream()
//                .map(this::toHlvResponse)
//                .toList();
//    }
//
//    @Transactional(readOnly = true)
//    public List<PhongTapPublicResponse> getAllPhongTap() {
//        return phongTapRepository.findAll()
//                .stream()
//                .map(this::toPhongTapResponse)
//                .toList();
//    }
//
//    @Transactional(readOnly = true)
//    public TrangChuPublicResponse getDuLieuTrangChu() {
//        var allKhoaHoc = khoaHocRepository.findAll();
//        var allHlv = getAllHuanLuyenVien();
//        var allPhong = getAllPhongTap();
//
//        return TrangChuPublicResponse.builder()
//                .tongKhoaHoc(allKhoaHoc.size())
//                .tongHuanLuyenVien(allHlv.size())
//                .tongPhongTap(allPhong.size())
//                .khoaHocNoiBat(allKhoaHoc.stream().limit(3).toList())
//                .huanLuyenVienTieuBieu(allHlv.stream().limit(4).toList())
//                .phongTapNoiBat(allPhong.stream().limit(3).toList())
//                .build();
//    }
//
//    private HuanLuyenVienPublicResponse toHlvResponse(HuanLuyenVien hlv) {
//        var nd = hlv.getNguoiDung();
//        return HuanLuyenVienPublicResponse.builder()
//                .hlvId(hlv.getHlvId())
//                .hoTen(nd != null ? nd.getHoTen() : "Huấn luyện viên Yoga")
//                .email(nd != null ? nd.getEmail() : null)
//                .soDienThoai(nd != null ? nd.getSoDienThoai() : null)
//                .chuyenMon(hlv.getChuyenMon())
//                .soNamKinhNghiem(hlv.getSoNamKinhNghiem())
//                .chungChi(hlv.getChungChi())
//                .moTa(hlv.getMoTa())
//                .anhDaiDien(hlv.getAnhDaiDien())
//                .build();
//    }
//
//    private PhongTapPublicResponse toPhongTapResponse(PhongTap pt) {
//        return PhongTapPublicResponse.builder()
//                .phongTapId(pt.getPhongTapId())
//                .tenPhong(pt.getTenPhong())
//                .sucChua(pt.getSucChua())
//                .viTri(pt.getViTri())
//                .moTa(pt.getMoTa())
//                .trangThai(pt.getTrangThai())
//                .build();
//    }
//}