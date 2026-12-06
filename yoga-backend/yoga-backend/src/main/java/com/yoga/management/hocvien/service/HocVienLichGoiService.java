package com.yoga.management.hocvien.service;

import com.yoga.management.common.exception.ResourceNotFoundException;
import com.yoga.management.dangky.entity.DangKyHoc;
import com.yoga.management.dangky.entity.DatLich;
import com.yoga.management.dangky.entity.DiemDanh;
import com.yoga.management.dangky.repository.DangKyHocRepository;
import com.yoga.management.dangky.repository.DatLichRepository;
import com.yoga.management.dangky.repository.DiemDanhRepository;
import com.yoga.management.danhmuc.entity.PhongTap;
import com.yoga.management.hocvien.dto.HocVienDiemDanhItemResponse;
import com.yoga.management.hocvien.dto.HocVienGoiTapResponse;
import com.yoga.management.hocvien.dto.HocVienLichBuoiResponse;
import com.yoga.management.lophoc.entity.BuoiHoc;
import com.yoga.management.lophoc.entity.LopHoc;
import com.yoga.management.nguoidung.entity.HuanLuyenVien;
import com.yoga.management.nguoidung.entity.NguoiDung;
import com.yoga.management.nguoidung.repository.NguoiDungRepository;
import java.lang.reflect.Method;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class HocVienLichGoiService {

    private final DatLichRepository datLichRepository;
    private final DangKyHocRepository dangKyHocRepository;
    private final DiemDanhRepository diemDanhRepository;
    private final NguoiDungRepository nguoiDungRepository;

    @Transactional(readOnly = true)
    public List<HocVienLichBuoiResponse> getThoiKhoaBieu(LocalDate fromDate, LocalDate toDate) {
        NguoiDung hocVien = getCurrentNguoiDung();
        List<DatLich> items = datLichRepository.findScheduleByHocVienId(
                hocVien.getNguoiDungId(), fromDate, toDate);

        List<HocVienLichBuoiResponse> result = new ArrayList<>();
        for (DatLich dl : items) {
            BuoiHoc bh = dl.getBuoiHoc();
            LopHoc lh = bh != null ? bh.getLopHoc() : null;
            DangKyHoc dk = dl.getDangKyHoc();
            PhongTap phong = bh != null ? bh.getPhongTap() : null;

            String tenKhoaHoc = "—";
            if (dk != null && dk.getKhoaHoc() != null) {
                tenKhoaHoc = dk.getKhoaHoc().getTenKhoaHoc();
            } else if (lh != null && lh.getKhoaHoc() != null) {
                tenKhoaHoc = lh.getKhoaHoc().getTenKhoaHoc();
            }

            String tenPhong = resolveTenPhong(phong);
            String tenHlv = resolveTenHlv(bh != null ? bh.getHuanLuyenVien() : null);

            HocVienLichBuoiResponse dto = HocVienLichBuoiResponse.builder()
                    .datLichId(dl.getDatLichId())
                    .buoiHocId(bh != null ? bh.getBuoiHocId() : null)
                    .dangKyId(dk != null ? dk.getDangKyId() : null)
                    .ngayHoc(bh != null ? bh.getNgayHoc() : null)
                    .gioBatDau(bh != null ? bh.getGioBatDau() : null)
                    .gioKetThuc(bh != null ? bh.getGioKetThuc() : null)
                    .loaiBuoi(bh != null ? bh.getLoaiLich() : null)
                    .trangThaiBuoi(bh != null ? bh.getTrangThai() : null)
                    .trangThaiDatLich(dl.getTrangThai())
                    .tenKhoaHoc(tenKhoaHoc)
                    .tenLop(lh != null ? lh.getTenLop() : (bh != null && bh.getTenBuoiHoc() != null ? bh.getTenBuoiHoc() : "Buổi 1-on-1"))
                    .tenHlv(tenHlv)
                    .tenPhong(tenPhong)
                    .build();
            result.add(dto);
        }
        return result;
    }

    @Transactional(readOnly = true)
    public List<HocVienGoiTapResponse> getGoiTapCuaToi() {
        NguoiDung hocVien = getCurrentNguoiDung();
        List<DangKyHoc> list = dangKyHocRepository.findAllByHocVienIdOrderByNgayDangKyDesc(
                hocVien.getNguoiDungId());

        List<HocVienGoiTapResponse> result = new ArrayList<>();
        for (DangKyHoc dk : list) {
            boolean active = "THANH_CONG".equals(dk.getTrangThaiDangKy())
                    || "DA_THANH_TOAN".equals(dk.getTrangThaiThanhToan());
            if (!active) {
                continue;
            }
            int toiDa = dk.getSoBuoiToiDa() != null ? dk.getSoBuoiToiDa() : 0;
            int daDung = dk.getSoBuoiDaDung() != null ? dk.getSoBuoiDaDung() : 0;
            int conLai = Math.max(0, toiDa - daDung);

            HocVienGoiTapResponse dto = HocVienGoiTapResponse.builder()
                    .dangKyId(dk.getDangKyId())
                    .khoaHocId(dk.getKhoaHoc().getKhoaHocId())
                    .tenKhoaHoc(dk.getKhoaHoc().getTenKhoaHoc())
                    .loaiKhoaHoc(dk.getKhoaHoc().getLoaiKhoaHoc())
                    .lopHocId(dk.getLopHoc() != null ? dk.getLopHoc().getLopHocId() : null)
                    .tenLop(dk.getLopHoc() != null ? dk.getLopHoc().getTenLop() : "Gói 1-on-1")
                    .giaTien(dk.getKhoaHoc().getGiaTien())
                    .soBuoiToiDa(toiDa)
                    .soBuoiDaDung(daDung)
                    .soBuoiConLai(conLai)
                    .ngayDangKy(dk.getNgayDangKy())
                    .ngayHetHan(dk.getNgayHetHan())
                    .trangThaiThanhToan(dk.getTrangThaiThanhToan())
                    .trangThaiDangKy(dk.getTrangThaiDangKy())
                    .build();
            result.add(dto);
        }
        return result;
    }

    @Transactional(readOnly = true)
    public List<HocVienDiemDanhItemResponse> getLichSuDiemDanh() {
        NguoiDung hocVien = getCurrentNguoiDung();
        List<DiemDanh> records = diemDanhRepository.findAllByHocVienIdOrderByBuoiHocDesc(
                hocVien.getNguoiDungId());

        List<HocVienDiemDanhItemResponse> result = new ArrayList<>();
        for (DiemDanh dd : records) {
            BuoiHoc bh = dd.getBuoiHoc();
            LopHoc lh = bh != null ? bh.getLopHoc() : null;
            String tenKhoaHoc = (lh != null && lh.getKhoaHoc() != null)
                    ? lh.getKhoaHoc().getTenKhoaHoc()
                    : "Yoga";

            HocVienDiemDanhItemResponse dto = HocVienDiemDanhItemResponse.builder()
                    .diemDanhId(dd.getDiemDanhId())
                    .buoiHocId(bh != null ? bh.getBuoiHocId() : null)
                    .ngayHoc(bh != null ? bh.getNgayHoc() : null)
                    .gioBatDau(bh != null ? bh.getGioBatDau() : null)
                    .gioKetThuc(bh != null ? bh.getGioKetThuc() : null)
                    .tenKhoaHoc(tenKhoaHoc)
                    .tenLop(lh != null ? lh.getTenLop() : (bh != null && bh.getTenBuoiHoc() != null ? bh.getTenBuoiHoc() : "Buổi 1-on-1"))
                    .tenHlv(resolveTenHlv(bh != null ? bh.getHuanLuyenVien() : null))
                    .trangThaiDiemDanh(dd.getTrangThai())
                    .thoiGianDiemDanh(dd.getThoiGianDiemDanh())
                    .ghiChu(dd.getGhiChu())
                    .build();
            result.add(dto);
        }
        return result;
    }

    private String resolveTenPhong(PhongTap phong) {
        if (phong == null) {
            return "—";
        }
        try {
            Method m = phong.getClass().getMethod("getTenPhong");
            Object val = m.invoke(phong);
            return val != null ? val.toString() : "—";
        } catch (Exception ignored) {
            return "—";
        }
    }

    private String resolveTenHlv(HuanLuyenVien hlv) {
        if (hlv == null) {
            return "—";
        }
        try {
            Method getNguoiDung = hlv.getClass().getMethod("getNguoiDung");
            Object nd = getNguoiDung.invoke(hlv);
            if (nd != null) {
                Method getHoTen = nd.getClass().getMethod("getHoTen");
                Object hoTen = getHoTen.invoke(nd);
                if (hoTen != null) {
                    return hoTen.toString();
                }
            }
        } catch (Exception ignored) {
        }
        try {
            Method getHoTen = hlv.getClass().getMethod("getHoTen");
            Object hoTen = getHoTen.invoke(hlv);
            if (hoTen != null) {
                return hoTen.toString();
            }
        } catch (Exception ignored) {
        }
        return "—";
    }

    private NguoiDung getCurrentNguoiDung() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getName() == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Chưa đăng nhập");
        }
        String email = auth.getName().trim();
        return nguoiDungRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng: " + email));
    }
}