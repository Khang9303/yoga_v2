package com.yoga.management.thanhtoan.service;

import com.yoga.management.common.exception.ResourceNotFoundException;
import com.yoga.management.dangky.entity.DangKyHoc;
import com.yoga.management.dangky.entity.DatLich;
import com.yoga.management.dangky.entity.ThanhToan;
import com.yoga.management.dangky.repository.DangKyHocRepository;
import com.yoga.management.dangky.repository.DatLichRepository;
import com.yoga.management.dangky.repository.ThanhToanRepository;
import com.yoga.management.danhmuc.entity.KhoaHoc;
import com.yoga.management.lophoc.entity.BuoiHoc;
import com.yoga.management.lophoc.repository.BuoiHocRepository;
import com.yoga.management.nguoidung.entity.NguoiDung;
import com.yoga.management.nguoidung.repository.NguoiDungRepository;
import com.yoga.management.thanhtoan.dto.HocVienHoaDonResponse;
import com.yoga.management.thanhtoan.dto.StaffThanhToanResponse;
import com.yoga.management.thanhtoan.dto.TuChoiThanhToanRequest;
import com.yoga.management.thanhtoan.dto.XacNhanThanhToanRequest;
import com.yoga.management.thanhtoan.entity.HoaDon;
import com.yoga.management.thanhtoan.repository.HoaDonRepository;
import com.yoga.management.thongbao.entity.ThongBaoEmail;
import com.yoga.management.thongbao.repository.ThongBaoEmailRepository;
import com.yoga.management.thongbao.service.ThongBaoEmailAsyncService;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class ThanhToanHoaDonService {

    private static final ZoneId VIETNAM_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final DateTimeFormatter INVOICE_DATE_FMT = DateTimeFormatter.ofPattern("yyyyMMdd");

    @PersistenceContext
    private EntityManager entityManager;

    private final ThanhToanRepository thanhToanRepository;
    private final DangKyHocRepository dangKyHocRepository;
    private final DatLichRepository datLichRepository;
    private final BuoiHocRepository buoiHocRepository;
    private final HoaDonRepository hoaDonRepository;
    private final ThongBaoEmailRepository thongBaoEmailRepository;
    private final ThongBaoEmailAsyncService thongBaoEmailAsyncService;
    private final NguoiDungRepository nguoiDungRepository;

    @Transactional(readOnly = true)
    public List<StaffThanhToanResponse> getDanhSachThanhToanStaff(String trangThai, String keyword) {
        String cleanStatus = (trangThai != null && !trangThai.isBlank())
                ? trangThai.trim().toUpperCase()
                : null;
        String cleanKeyword = (keyword != null && !keyword.isBlank())
                ? keyword.trim()
                : null;

        return thanhToanRepository.searchStaffThanhToan(cleanStatus, cleanKeyword)
                .stream()
                .map(this::toStaffResponse)
                .toList();
    }

    @Transactional
    public StaffThanhToanResponse xacNhanThanhToan(
            Integer thanhToanId, XacNhanThanhToanRequest request) {
        NguoiDung nhanVien = getCurrentNguoiDung();
        LocalDateTime now = LocalDateTime.now(VIETNAM_ZONE);

        ThanhToan thanhToan = thanhToanRepository.findDetailById(thanhToanId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy giao dịch thanh toán #" + thanhToanId));

        if (!"CHO_XAC_NHAN".equals(thanhToan.getTrangThai())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Giao dịch này đã được xử lý (" + thanhToan.getTrangThai() + ")");
        }

        DangKyHoc dk = thanhToan.getDangKyHoc();
        if ("DA_HUY".equals(dk.getTrangThaiDangKy()) || "HET_HAN".equals(dk.getTrangThaiDangKy())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Đơn đăng ký đã ở trạng thái " + dk.getTrangThaiDangKy() + ", không thể xác nhận");
        }

        String maGd = (request != null && request.getMaGiaoDich() != null)
                ? request.getMaGiaoDich().trim()
                : null;
        if (maGd != null && !maGd.isEmpty()) {
            if (thanhToanRepository.existsByPhuongThucThanhToanAndMaGiaoDich(
                    thanhToan.getPhuongThucThanhToan(), maGd)) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT, "Mã giao dịch đã tồn tại trong hệ thống");
            }
            thanhToan.setMaGiaoDich(maGd);
        }

        // 1. Cập nhật ThanhToan -> THANH_CONG và đóng các giao dịch CHO_XAC_NHAN khác của cùng đơn
        thanhToan.setTrangThai("THANH_CONG");
        thanhToan.setNguoiXacNhan(nhanVien);
        thanhToan.setNgayXacNhan(now);
        ThanhToan savedTt = thanhToanRepository.save(thanhToan);

        entityManager.createQuery("""
                UPDATE ThanhToan tt
                SET tt.trangThai = 'THAT_BAI',
                    tt.nguoiXacNhan = :nhanVien,
                    tt.ngayXacNhan = :now
                WHERE tt.dangKyHoc.dangKyId = :dangKyId
                  AND tt.thanhToanId <> :currentTtId
                  AND tt.trangThai = 'CHO_XAC_NHAN'
                """)
                .setParameter("nhanVien", nhanVien)
                .setParameter("now", now)
                .setParameter("dangKyId", dk.getDangKyId())
                .setParameter("currentTtId", savedTt.getThanhToanId())
                .executeUpdate();

        // 2. Cập nhật DangKyHoc -> THANH_CONG & DA_THANH_TOAN, tính NgayHetHan
        KhoaHoc khoaHoc = dk.getKhoaHoc();
        LocalDate ngayHetHan = null;
        if (khoaHoc.getThoiHanNgay() != null && khoaHoc.getThoiHanNgay() > 0) {
            ngayHetHan = now.toLocalDate().plusDays(khoaHoc.getThoiHanNgay());
        }
        dk.setTrangThaiThanhToan("DA_THANH_TOAN");
        dk.setTrangThaiDangKy("THANH_CONG");
        dk.setNgayHetHan(ngayHetHan);
        dangKyHocRepository.save(dk);

        // 3. Nếu là gói nhóm có LopHoc, tạo DatLich cho tất cả BuoiHoc SAP_TOI của lớp
        if (dk.getLopHoc() != null) {
            List<BuoiHoc> buoiHocs = buoiHocRepository
                    .findAllByLopHoc_LopHocIdOrderByNgayHocAscGioBatDauAsc(dk.getLopHoc().getLopHocId());
            for (BuoiHoc buoi : buoiHocs) {
                if (!"SAP_TOI".equals(buoi.getTrangThai())) {
                    continue;
                }
                boolean existed = datLichRepository.existsByBuoiHoc_BuoiHocIdAndHocVien_NguoiDungId(
                        buoi.getBuoiHocId(), dk.getHocVien().getNguoiDungId());
                if (!existed) {
                    DatLich datLich = DatLich.builder()
                            .buoiHoc(buoi)
                            .hocVien(dk.getHocVien())
                            .dangKyHoc(dk)
                            .trangThai("DA_DAT")
                            .ngayDat(now)
                            .datBoi(nhanVien)
                            .build();
                    datLichRepository.save(datLich);
                }
            }
        }

        // 4. Tạo HoaDon
        String maHoaDon = "HD-" + now.format(INVOICE_DATE_FMT) + "-"
                + String.format("%05d", savedTt.getThanhToanId());
        String ghiChuHd = (request != null && request.getGhiChuHoaDon() != null && !request.getGhiChuHoaDon().isBlank())
                ? request.getGhiChuHoaDon().trim()
                : ("Thanh toán gói " + khoaHoc.getTenKhoaHoc() + " (#DK" + dk.getDangKyId() + ")");

        HoaDon hoaDon = HoaDon.builder()
                .thanhToan(savedTt)
                .maHoaDon(maHoaDon)
                .tongTien(savedTt.getSoTien())
                .ngayLap(now)
                .ghiChu(ghiChuHd)
                .build();
        hoaDonRepository.save(hoaDon);

        // 5. Ghi hàng đợi ThongBaoEmail (XAC_NHAN_THANH_TOAN) & gửi bất đồng bộ sau khi commit
        NguoiDung hocVien = dk.getHocVien();
        ThongBaoEmail email = ThongBaoEmail.builder()
                .nguoiNhan(hocVien)
                .buoiHoc(null)
                .emailNhan(hocVien.getEmail())
                .tieuDe("Xác nhận thanh toán & Hóa đơn " + maHoaDon)
                .noiDung("Xin chào " + hocVien.getHoTen()
                        + ", phòng tập xác nhận bạn đã thanh toán thành công "
                        + savedTt.getSoTien() + " VND cho khóa học "
                        + khoaHoc.getTenKhoaHoc() + ". Mã hóa đơn: " + maHoaDon + ".")
                .loaiThongBao("XAC_NHAN_THANH_TOAN")
                .trangThai("CHO_GUI")
                .soLanThu(0)
                .ngayTao(now)
                .build();
        ThongBaoEmail savedEmail = thongBaoEmailRepository.save(email);
        Integer emailId = savedEmail.getThongBaoId();
        if (emailId != null) {
            if (TransactionSynchronizationManager.isSynchronizationActive()) {
                TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                    @Override
                    public void afterCommit() {
                        thongBaoEmailAsyncService.guiBatDongBo(emailId);
                    }
                });
            } else {
                thongBaoEmailAsyncService.guiBatDongBo(emailId);
            }
        }

        return toStaffResponse(savedTt);
    }

    @Transactional
    public StaffThanhToanResponse tuChoiThanhToan(
            Integer thanhToanId, TuChoiThanhToanRequest request) {
        NguoiDung nhanVien = getCurrentNguoiDung();
        LocalDateTime now = LocalDateTime.now(VIETNAM_ZONE);

        ThanhToan thanhToan = thanhToanRepository.findDetailById(thanhToanId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy giao dịch thanh toán #" + thanhToanId));

        if (!"CHO_XAC_NHAN".equals(thanhToan.getTrangThai())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Giao dịch này đã được xử lý (" + thanhToan.getTrangThai() + ")");
        }

        thanhToan.setTrangThai("THAT_BAI");
        thanhToan.setNguoiXacNhan(nhanVien);
        thanhToan.setNgayXacNhan(now);
        ThanhToan saved = thanhToanRepository.save(thanhToan);

        return toStaffResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<HocVienHoaDonResponse> getGiaoDichVaHoaDonCuaToi() {
        NguoiDung hocVien = getCurrentNguoiDung();
        return thanhToanRepository
                .findAllByHocVienIdOrderByNgayThanhToanDesc(hocVien.getNguoiDungId())
                .stream()
                .map(tt -> {
                    DangKyHoc dk = tt.getDangKyHoc();
                    HoaDon hd = hoaDonRepository
                            .findByThanhToan_ThanhToanId(tt.getThanhToanId())
                            .orElse(null);

                    return HocVienHoaDonResponse.builder()
                            .thanhToanId(tt.getThanhToanId())
                            .dangKyId(dk.getDangKyId())
                            .hoaDonId(hd != null ? hd.getHoaDonId() : null)
                            .maHoaDon(hd != null ? hd.getMaHoaDon() : null)
                            .tenKhoaHoc(dk.getKhoaHoc().getTenKhoaHoc())
                            .tenLop(dk.getLopHoc() != null ? dk.getLopHoc().getTenLop() : null)
                            .soTien(tt.getSoTien())
                            .phuongThucThanhToan(tt.getPhuongThucThanhToan())
                            .maGiaoDich(tt.getMaGiaoDich())
                            .noiDungChuyenKhoan("YOGA DK" + dk.getDangKyId())
                            .trangThaiThanhToan(tt.getTrangThai())
                            .trangThaiDangKy(dk.getTrangThaiDangKy())
                            .ngayThanhToan(tt.getNgayThanhToan())
                            .ngayLapHoaDon(hd != null ? hd.getNgayLap() : null)
                            .ngayHetHanGoi(dk.getNgayHetHan())
                            .ghiChuHoaDon(hd != null ? hd.getGhiChu() : null)
                            .build();
                })
                .toList();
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

    private StaffThanhToanResponse toStaffResponse(ThanhToan tt) {
        DangKyHoc dk = tt.getDangKyHoc();
        NguoiDung hv = dk.getHocVien();
        String maHoaDon = hoaDonRepository
                .findByThanhToan_ThanhToanId(tt.getThanhToanId())
                .map(HoaDon::getMaHoaDon)
                .orElse(null);

        return StaffThanhToanResponse.builder()
                .thanhToanId(tt.getThanhToanId())
                .dangKyId(dk.getDangKyId())
                .hocVienId(hv.getNguoiDungId())
                .tenHocVien(hv.getHoTen())
                .emailHocVien(hv.getEmail())
                .soDienThoai(hv.getSoDienThoai())
                .tenKhoaHoc(dk.getKhoaHoc().getTenKhoaHoc())
                .tenLop(dk.getLopHoc() != null ? dk.getLopHoc().getTenLop() : null)
                .soTien(tt.getSoTien())
                .phuongThucThanhToan(tt.getPhuongThucThanhToan())
                .maGiaoDich(tt.getMaGiaoDich())
                .noiDungChuyenKhoan("YOGA DK" + dk.getDangKyId())
                .trangThai(tt.getTrangThai())
                .trangThaiDangKy(dk.getTrangThaiDangKy())
                .hanGiuCho(dk.getHanGiuCho())
                .ngayThanhToan(tt.getNgayThanhToan())
                .tenNguoiXacNhan(tt.getNguoiXacNhan() != null ? tt.getNguoiXacNhan().getHoTen() : null)
                .ngayXacNhan(tt.getNgayXacNhan())
                .maHoaDon(maHoaDon)
                .build();
    }
}
