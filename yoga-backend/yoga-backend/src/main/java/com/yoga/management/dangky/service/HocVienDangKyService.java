package com.yoga.management.dangky.service;

import com.yoga.management.common.exception.ResourceNotFoundException;
import com.yoga.management.dangky.dto.DangKyLopRequest;
import com.yoga.management.dangky.dto.DangKyLopResponse;
import com.yoga.management.dangky.entity.DangKyHoc;
import com.yoga.management.dangky.entity.DatLich;
import com.yoga.management.dangky.entity.ThanhToan;
import com.yoga.management.dangky.repository.DangKyHocRepository;
import com.yoga.management.dangky.repository.DatLichRepository;
import com.yoga.management.dangky.repository.ThanhToanRepository;
import com.yoga.management.danhmuc.entity.KhoaHoc;
import com.yoga.management.lophoc.entity.BuoiHoc;
import com.yoga.management.lophoc.entity.LopHoc;
import com.yoga.management.lophoc.repository.LopHocRepository;
import com.yoga.management.nguoidung.entity.NguoiDung;
import com.yoga.management.nguoidung.repository.NguoiDungRepository;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class HocVienDangKyService {

    private static final ZoneId VIETNAM_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final int HOLD_MINUTES = 15;

    private final DangKyHocRepository dangKyHocRepository;
    private final DatLichRepository datLichRepository;
    private final ThanhToanRepository thanhToanRepository;
    private final LopHocRepository lopHocRepository;
    private final NguoiDungRepository nguoiDungRepository;

    @Transactional
    public DangKyLopResponse dangKyLopNhom(DangKyLopRequest request) {
        NguoiDung hocVien = getCurrentNguoiDung();
        LocalDateTime now = LocalDateTime.now(VIETNAM_ZONE);

        LopHoc lopHoc = lopHocRepository.findById(request.getLopHocId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy lớp học với mã: " + request.getLopHocId()));

        if (!"MO_DANG_KY".equals(lopHoc.getTrangThai())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Lớp học hiện không mở đăng ký");
        }

        KhoaHoc khoaHoc = lopHoc.getKhoaHoc();
        if (khoaHoc == null || !Boolean.TRUE.equals(khoaHoc.getTrangThai())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Khóa học không khả dụng");
        }

        boolean alreadyRegistered = dangKyHocRepository.existsActiveOrHoldingByHocVienAndLop(
                hocVien.getNguoiDungId(), lopHoc.getLopHocId(), now);
        if (alreadyRegistered) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Bạn đã có đăng ký hoặc đang giữ chỗ cho lớp này");
        }

        long activeCount = dangKyHocRepository.countActiveRegistrationsByLopHocId(
                lopHoc.getLopHocId(), now);
        if (activeCount >= lopHoc.getSoHocVienToiDa()) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Lớp học đã hết chỗ");
        }

        LocalDateTime hanGiuCho = now.plusMinutes(HOLD_MINUTES);
        BigDecimal soTien = khoaHoc.getGiaTien() != null ? khoaHoc.getGiaTien() : BigDecimal.ZERO;

        DangKyHoc dangKy = DangKyHoc.builder()
                .hocVien(hocVien)
                .khoaHoc(khoaHoc)
                .lopHoc(lopHoc)
                .soBuoiToiDa(khoaHoc.getTongSoBuoi())
                .soBuoiDaDung(0)
                .ngayDangKy(now)
                .hanGiuCho(hanGiuCho)
                .ngayHetHan(null)
                .trangThaiThanhToan("CHUA_THANH_TOAN")
                .trangThaiDangKy("CHO_THANH_TOAN")
                .build();

        DangKyHoc savedDangKy;
        try {
            savedDangKy = dangKyHocRepository.saveAndFlush(dangKy);
        } catch (DataIntegrityViolationException ex) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Không thể đăng ký trùng lớp hoặc lớp vừa đầy chỗ");
        }

        ThanhToan thanhToan = ThanhToan.builder()
                .dangKyHoc(savedDangKy)
                .nguoiThanhToan(hocVien)
                .soTien(soTien)
                .phuongThucThanhToan("CHUYEN_KHOAN")
                .trangThai("CHO_XAC_NHAN")
                .ngayThanhToan(now)
                .build();

        ThanhToan savedThanhToan = thanhToanRepository.save(thanhToan);
        return toResponse(savedDangKy, savedThanhToan.getThanhToanId(), soTien);
    }

    @Transactional(readOnly = true)
    public List<DangKyLopResponse> getDanhSachDangKyCuaToi() {
        NguoiDung hocVien = getCurrentNguoiDung();
        return dangKyHocRepository.findAllByHocVienIdOrderByNgayDangKyDesc(hocVien.getNguoiDungId())
                .stream()
                .map(dk -> {
                    Integer ttId = thanhToanRepository
                            .findTopByDangKyHoc_DangKyIdOrderByThanhToanIdDesc(dk.getDangKyId())
                            .map(ThanhToan::getThanhToanId)
                            .orElse(null);
                    BigDecimal soTien = dk.getKhoaHoc() != null && dk.getKhoaHoc().getGiaTien() != null
                            ? dk.getKhoaHoc().getGiaTien()
                            : BigDecimal.ZERO;
                    return toResponse(dk, ttId, soTien);
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public DangKyLopResponse getChiTietDangKy(Integer dangKyId) {
        NguoiDung hocVien = getCurrentNguoiDung();
        DangKyHoc dk = dangKyHocRepository.findDetailById(dangKyId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy đơn đăng ký #" + dangKyId));

        if (!dk.getHocVien().getNguoiDungId().equals(hocVien.getNguoiDungId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Không có quyền xem đơn đăng ký này");
        }

        Integer ttId = thanhToanRepository
                .findTopByDangKyHoc_DangKyIdOrderByThanhToanIdDesc(dk.getDangKyId())
                .map(ThanhToan::getThanhToanId)
                .orElse(null);
        BigDecimal soTien = dk.getKhoaHoc() != null && dk.getKhoaHoc().getGiaTien() != null
                ? dk.getKhoaHoc().getGiaTien()
                : BigDecimal.ZERO;
        return toResponse(dk, ttId, soTien);
    }

    @Transactional
    public DangKyLopResponse huyDangKyChuaThanhToan(Integer dangKyId) {
        NguoiDung hocVien = getCurrentNguoiDung();
        DangKyHoc dk = dangKyHocRepository.findDetailById(dangKyId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy đơn đăng ký #" + dangKyId));

        if (!dk.getHocVien().getNguoiDungId().equals(hocVien.getNguoiDungId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Không có quyền hủy đơn đăng ký này");
        }

        if (!"CHO_THANH_TOAN".equals(dk.getTrangThaiDangKy())
                || !"CHUA_THANH_TOAN".equals(dk.getTrangThaiThanhToan())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Chỉ có thể hủy đơn đăng ký đang chờ thanh toán");
        }

        dk.setTrangThaiDangKy("DA_HUY");
        DangKyHoc saved = dangKyHocRepository.save(dk);

        List<DatLich> linkedBookings = datLichRepository.findActiveByDangKyId(saved.getDangKyId());
        for (DatLich dl : linkedBookings) {
            dl.setTrangThai("DA_HUY");
            BuoiHoc bh = dl.getBuoiHoc();
            if (bh != null
                    && "1ON1".equalsIgnoreCase(bh.getLoaiLich())
                    && !"HOAN_THANH".equals(bh.getTrangThai())
                    && !"DANG_HOAT_DONG".equals(bh.getTrangThai())) {
                bh.setTrangThai("HUY");
            }
            datLichRepository.save(dl);
        }

        thanhToanRepository.findTopByDangKyHoc_DangKyIdOrderByThanhToanIdDesc(saved.getDangKyId())
                .ifPresent(tt -> {
                    if ("CHO_XAC_NHAN".equals(tt.getTrangThai())) {
                        tt.setTrangThai("THAT_BAI");
                        thanhToanRepository.save(tt);
                    }
                });

        Integer ttId = thanhToanRepository
                .findTopByDangKyHoc_DangKyIdOrderByThanhToanIdDesc(saved.getDangKyId())
                .map(ThanhToan::getThanhToanId)
                .orElse(null);
        BigDecimal soTien = saved.getKhoaHoc() != null && saved.getKhoaHoc().getGiaTien() != null
                ? saved.getKhoaHoc().getGiaTien()
                : BigDecimal.ZERO;
        return toResponse(saved, ttId, soTien);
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

    private DangKyLopResponse toResponse(DangKyHoc dk, Integer thanhToanId, BigDecimal soTien) {
        String noiDungCk = "YOGA DK" + dk.getDangKyId();
        String thongTinCk = "Chuyển khoản ngân hàng (QR/STK) với nội dung: " + noiDungCk;
        return DangKyLopResponse.builder()
                .dangKyId(dk.getDangKyId())
                .thanhToanId(thanhToanId)
                .khoaHocId(dk.getKhoaHoc().getKhoaHocId())
                .tenKhoaHoc(dk.getKhoaHoc().getTenKhoaHoc())
                .lopHocId(dk.getLopHoc() != null ? dk.getLopHoc().getLopHocId() : null)
                .tenLop(dk.getLopHoc() != null ? dk.getLopHoc().getTenLop() : null)
                .soTien(soTien)
                .soBuoiToiDa(dk.getSoBuoiToiDa())
                .soBuoiDaDung(dk.getSoBuoiDaDung())
                .ngayDangKy(dk.getNgayDangKy())
                .hanGiuCho(dk.getHanGiuCho())
                .ngayHetHan(dk.getNgayHetHan())
                .trangThaiThanhToan(dk.getTrangThaiThanhToan())
                .trangThaiDangKy(dk.getTrangThaiDangKy())
                .noiDungChuyenKhoan(noiDungCk)
                .thongTinThanhToan(thongTinCk)
                .build();
    }
}