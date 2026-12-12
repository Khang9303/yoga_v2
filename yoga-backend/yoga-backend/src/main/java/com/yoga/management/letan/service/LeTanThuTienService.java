package com.yoga.management.letan.service;

import com.yoga.management.common.exception.ResourceNotFoundException;
import com.yoga.management.dangky.entity.DangKyHoc;
import com.yoga.management.dangky.entity.DatLich;
import com.yoga.management.dangky.entity.ThanhToan;
import com.yoga.management.dangky.repository.DangKyHocRepository;
import com.yoga.management.dangky.repository.DatLichRepository;
import com.yoga.management.dangky.repository.ThanhToanRepository;
import com.yoga.management.danhmuc.entity.KhoaHoc;
import com.yoga.management.letan.dto.LeTanThuTienRequest;
import com.yoga.management.letan.dto.LeTanThuTienResponse;
import com.yoga.management.lophoc.entity.BuoiHoc;
import com.yoga.management.nguoidung.entity.NguoiDung;
import com.yoga.management.nguoidung.repository.NguoiDungRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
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
public class LeTanThuTienService {

    private static final ZoneId ZONE_VN = ZoneId.of("Asia/Ho_Chi_Minh");

    @PersistenceContext
    private EntityManager entityManager;

    private final DangKyHocRepository dangKyHocRepository;
    private final ThanhToanRepository thanhToanRepository;
    private final DatLichRepository datLichRepository;
    private final NguoiDungRepository nguoiDungRepository;

    @Transactional
    public LeTanThuTienResponse thuTienTaiQuay(LeTanThuTienRequest req) {
        NguoiDung leTan = getCurrentNguoiDung();
        LocalDateTime now = LocalDateTime.now(ZONE_VN);
        LocalDate today = now.toLocalDate();

        String method = req.getPhuongThuc() == null
                ? ""
                : req.getPhuongThuc().trim().toUpperCase(Locale.ROOT);
        if (!"TIEN_MAT".equals(method) && !"CHUYEN_KHOAN".equals(method)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Phương thức thanh toán tại quầy chỉ hỗ trợ TIEN_MAT hoặc CHUYEN_KHOAN");
        }

        DangKyHoc dk = dangKyHocRepository.findDetailById(req.getDangKyId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy đơn đăng ký #" + req.getDangKyId()));

        if ("DA_HUY".equals(dk.getTrangThaiDangKy()) || "HET_HAN".equals(dk.getTrangThaiDangKy())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Đơn đăng ký đã hủy hoặc hết hạn giữ chỗ");
        }

        if ("DA_THANH_TOAN".equals(dk.getTrangThaiThanhToan()) || "THANH_CONG".equals(dk.getTrangThaiDangKy())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Đơn đăng ký này đã được thanh toán và kích hoạt");
        }

        if (dk.getHanGiuCho() != null && !dk.getHanGiuCho().isAfter(now)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Đơn đăng ký đã quá hạn giữ chỗ");
        }

        KhoaHoc khoaHoc = dk.getKhoaHoc();
        BigDecimal soTien = (khoaHoc != null && khoaHoc.getGiaTien() != null)
                ? khoaHoc.getGiaTien()
                : BigDecimal.ZERO;

        String cleanMaGd = (req.getMaGiaoDich() == null || req.getMaGiaoDich().isBlank())
                ? null
                : req.getMaGiaoDich().trim();

        ThanhToan thanhToan = ThanhToan.builder()
                .dangKyHoc(dk)
                .nguoiThanhToan(dk.getHocVien())
                .soTien(soTien)
                .phuongThucThanhToan(method)
                .maGiaoDich(cleanMaGd)
                .trangThai("TIEN_MAT".equals(method) ? "THANH_CONG" : "CHO_XAC_NHAN")
                .ngayThanhToan(now)
                .nguoiXacNhan("TIEN_MAT".equals(method) ? leTan : null)
                .ngayXacNhan("TIEN_MAT".equals(method) ? now : null)
                .build();

        ThanhToan savedTt;
        try {
            savedTt = thanhToanRepository.saveAndFlush(thanhToan);
        } catch (DataIntegrityViolationException ex) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Mã giao dịch đã tồn tại cho phương thức thanh toán này");
        }

        String maHoaDon = null;
        if ("TIEN_MAT".equals(method)) {
            // Đóng các giao dịch CHO_XAC_NHAN khác của cùng đơn đăng ký để tránh bị treo chờ duyệt
            entityManager.createQuery("""
                    UPDATE ThanhToan tt
                    SET tt.trangThai = 'THAT_BAI',
                        tt.nguoiXacNhan = :nhanVien,
                        tt.ngayXacNhan = :now
                    WHERE tt.dangKyHoc.dangKyId = :dangKyId
                      AND tt.thanhToanId <> :currentTtId
                      AND tt.trangThai = 'CHO_XAC_NHAN'
                    """)
                    .setParameter("nhanVien", leTan)
                    .setParameter("now", now)
                    .setParameter("dangKyId", dk.getDangKyId())
                    .setParameter("currentTtId", savedTt.getThanhToanId())
                    .executeUpdate();

            dk.setTrangThaiThanhToan("DA_THANH_TOAN");
            dk.setTrangThaiDangKy("THANH_CONG");
            if (khoaHoc != null && khoaHoc.getThoiHanNgay() != null && khoaHoc.getThoiHanNgay() > 0) {
                dk.setNgayHetHan(today.plusDays(khoaHoc.getThoiHanNgay()));
            }
            dangKyHocRepository.save(dk);

            if (dk.getLopHoc() != null) {
                @SuppressWarnings("unchecked")
                List<BuoiHoc> upcomingSessions = entityManager.createQuery("""
                        SELECT bh FROM BuoiHoc bh
                        WHERE bh.lopHoc.lopHocId = :lopHocId
                          AND bh.trangThai = 'SAP_TOI'
                        ORDER BY bh.ngayHoc ASC, bh.gioBatDau ASC
                        """, BuoiHoc.class)
                        .setParameter("lopHocId", dk.getLopHoc().getLopHocId())
                        .getResultList();

                for (BuoiHoc bh : upcomingSessions) {
                    boolean existed = datLichRepository.existsByBuoiHoc_BuoiHocIdAndHocVien_NguoiDungId(
                            bh.getBuoiHocId(), dk.getHocVien().getNguoiDungId());
                    if (!existed) {
                        DatLich dl = DatLich.builder()
                                .buoiHoc(bh)
                                .hocVien(dk.getHocVien())
                                .dangKyHoc(dk)
                                .trangThai("DA_DAT")
                                .ngayDat(now)
                                .datBoi(leTan)
                                .build();
                        datLichRepository.save(dl);
                    }
                }
            }

            maHoaDon = "HD-" + now.format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"))
                    + "-" + UUID.randomUUID().toString().substring(0, 4).toUpperCase(Locale.ROOT);
            String ghiChuHd = (req.getGhiChu() != null && !req.getGhiChu().isBlank())
                    ? req.getGhiChu().trim()
                    : "Thu tiền mặt tại quầy cho đơn #DK" + dk.getDangKyId();

            entityManager.createNativeQuery("""
                    INSERT INTO HoaDon (ThanhToanID, MaHoaDon, TongTien, NgayLap, GhiChu)
                    VALUES (:ttId, :maHd, :tongTien, :ngayLap, :ghiChu)
                    """)
                    .setParameter("ttId", savedTt.getThanhToanId())
                    .setParameter("maHd", maHoaDon)
                    .setParameter("tongTien", soTien)
                    .setParameter("ngayLap", now)
                    .setParameter("ghiChu", ghiChuHd)
                    .executeUpdate();
        }

        String tenHocVien = dk.getHocVien() != null ? dk.getHocVien().getHoTen() : "—";
        String tenKhoaHoc = khoaHoc != null ? khoaHoc.getTenKhoaHoc() : "—";
        String tenLop = dk.getLopHoc() != null ? dk.getLopHoc().getTenLop() : "Gói 1-on-1";

        return LeTanThuTienResponse.builder()
                .thanhToanId(savedTt.getThanhToanId())
                .dangKyId(dk.getDangKyId())
                .hocVienId(dk.getHocVien() != null ? dk.getHocVien().getNguoiDungId() : null)
                .tenHocVien(tenHocVien)
                .tenKhoaHoc(tenKhoaHoc)
                .tenLop(tenLop)
                .soTien(soTien)
                .phuongThucThanhToan(savedTt.getPhuongThucThanhToan())
                .maGiaoDich(savedTt.getMaGiaoDich())
                .trangThaiThanhToan(savedTt.getTrangThai())
                .trangThaiDangKy(dk.getTrangThaiDangKy())
                .ngayHetHan(dk.getNgayHetHan())
                .ngayThanhToan(savedTt.getNgayThanhToan())
                .ngayXacNhan(savedTt.getNgayXacNhan())
                .maHoaDon(maHoaDon)
                .thongDiep("TIEN_MAT".equals(method)
                        ? "Thu tiền mặt thành công, gói đã kích hoạt và xuất hóa đơn " + maHoaDon
                        : "Đã ghi nhận giao dịch chuyển khoản chờ xác nhận")
                .build();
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