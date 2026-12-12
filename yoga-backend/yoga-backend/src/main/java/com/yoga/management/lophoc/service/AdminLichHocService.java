package com.yoga.management.lophoc.service;

import com.yoga.management.common.exception.BusinessConflictException;
import com.yoga.management.common.exception.ResourceNotFoundException;
import com.yoga.management.dangky.entity.DangKyHoc;
import com.yoga.management.dangky.entity.DatLich;
import com.yoga.management.dangky.repository.DangKyHocRepository;
import com.yoga.management.dangky.repository.DatLichRepository;
import com.yoga.management.danhmuc.entity.PhongTap;
import com.yoga.management.danhmuc.repository.PhongTapRepository;
import com.yoga.management.lophoc.dto.AdminDieuChinhBuoiHocRequest;
import com.yoga.management.lophoc.dto.AdminDieuChinhBuoiHocResponse;
import com.yoga.management.lophoc.dto.BuoiHocResponse;
import com.yoga.management.lophoc.entity.BuoiHoc;
import com.yoga.management.lophoc.repository.BuoiHocRepository;
import com.yoga.management.nguoidung.entity.HuanLuyenVien;
import com.yoga.management.nguoidung.entity.NguoiDung;
import com.yoga.management.nguoidung.repository.HuanLuyenVienRepository;
import com.yoga.management.thongbao.entity.ThongBaoEmail;
import com.yoga.management.thongbao.repository.ThongBaoEmailRepository;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AdminLichHocService {

    private static final Set<String> VALID_STATUSES =
            Set.of("SAP_TOI", "DANG_HOAT_DONG", "HOAN_THANH", "HUY");

    private final BuoiHocRepository buoiHocRepository;
    private final HuanLuyenVienRepository huanLuyenVienRepository;
    private final PhongTapRepository phongTapRepository;
    private final DatLichRepository datLichRepository;
    private final DangKyHocRepository dangKyHocRepository;
    private final ThongBaoEmailRepository thongBaoEmailRepository;

    @Transactional(readOnly = true)
    public List<BuoiHocResponse> getLichAdmin(
            LocalDate tuNgay,
            LocalDate denNgay,
            Integer hlvId,
            Integer phongId,
            Integer khoaHocId) {
        List<BuoiHoc> list = buoiHocRepository.searchAdminBuoiHoc(
                tuNgay, denNgay, hlvId, phongId, khoaHocId);
        return list.stream().map(this::toDto).toList();
    }

    @Transactional
    public AdminDieuChinhBuoiHocResponse dieuChinhBuoiHoc(
            Integer buoiHocId,
            AdminDieuChinhBuoiHocRequest req) {
        BuoiHoc buoiHoc = buoiHocRepository.findDetailById(buoiHocId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy buổi học với ID: " + buoiHocId));

        Integer oldHlvId = buoiHoc.getHuanLuyenVien().getHlvId();
        Integer oldPhongId = buoiHoc.getPhongTap().getPhongId();
        LocalDate oldNgay = buoiHoc.getNgayHoc();
        LocalTime oldBatDau = buoiHoc.getGioBatDau();
        LocalTime oldKetThuc = buoiHoc.getGioKetThuc();
        String oldTrangThai = buoiHoc.getTrangThai();

        LocalDate targetNgay = req.getNgayHoc() != null ? req.getNgayHoc() : oldNgay;
        LocalTime targetBatDau = req.getGioBatDau() != null ? req.getGioBatDau() : oldBatDau;
        LocalTime targetKetThuc = req.getGioKetThuc() != null ? req.getGioKetThuc() : oldKetThuc;

        if (!targetKetThuc.isAfter(targetBatDau)) {
            throw new IllegalArgumentException("Giờ kết thúc phải sau giờ bắt đầu");
        }

        String targetTrangThai = (req.getTrangThai() != null && !req.getTrangThai().isBlank())
                ? req.getTrangThai().trim().toUpperCase()
                : oldTrangThai;

        if (!VALID_STATUSES.contains(targetTrangThai)) {
            throw new IllegalArgumentException("Trạng thái buổi học không hợp lệ: " + targetTrangThai);
        }

        HuanLuyenVien targetHlv = buoiHoc.getHuanLuyenVien();
        if (req.getHlvId() != null && !Objects.equals(req.getHlvId(), oldHlvId)) {
            targetHlv = huanLuyenVienRepository.findById(req.getHlvId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Không tìm thấy HLV với ID: " + req.getHlvId()));
        }

        PhongTap targetPhong = buoiHoc.getPhongTap();
        if (req.getPhongId() != null && !Objects.equals(req.getPhongId(), oldPhongId)) {
            targetPhong = phongTapRepository.findById(req.getPhongId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Không tìm thấy phòng tập với ID: " + req.getPhongId()));
        }

        if (!"HUY".equals(targetTrangThai)) {
            if (!Boolean.TRUE.equals(targetHlv.getTrangThai())
                    || (targetHlv.getNguoiDung() != null
                            && !Boolean.TRUE.equals(targetHlv.getNguoiDung().getTrangThai()))) {
                throw new BusinessConflictException("Huấn luyện viên hiện không hoạt động");
            }
            if (!Boolean.TRUE.equals(targetPhong.getTrangThai())) {
                throw new BusinessConflictException("Phòng tập hiện đang bảo trì hoặc ngừng hoạt động");
            }

            boolean hlvConflict = buoiHocRepository.existsHlvConflictExcludingId(
                    targetHlv.getHlvId(), targetNgay, targetBatDau, targetKetThuc, buoiHocId);
            if (hlvConflict) {
                throw new BusinessConflictException(
                        "Huấn luyện viên đã có lịch dạy trùng khung giờ này");
            }

            boolean phongConflict = buoiHocRepository.existsPhongConflictExcludingId(
                    targetPhong.getPhongId(), targetNgay, targetBatDau, targetKetThuc, buoiHocId);
            if (phongConflict) {
                throw new BusinessConflictException(
                        "Phòng tập đã có buổi học trùng khung giờ này");
            }
        }

        List<DatLich> activeBookings = datLichRepository.findActiveByBuoiHocId(buoiHocId);

        buoiHoc.setHuanLuyenVien(targetHlv);
        buoiHoc.setPhongTap(targetPhong);
        buoiHoc.setNgayHoc(targetNgay);
        buoiHoc.setGioBatDau(targetBatDau);
        buoiHoc.setGioKetThuc(targetKetThuc);
        buoiHoc.setTrangThai(targetTrangThai);
        if (req.getGhiChu() != null) {
            buoiHoc.setGhiChu(req.getGhiChu().trim());
        }

        int soDatLichDaHuy = 0;
        int soBuoiDaHoan = 0;
        String loaiThongBao = null;

        if ("HUY".equals(targetTrangThai)) {
            loaiThongBao = "HUY_BUOI_HOC";
            Set<Integer> refundedDangKyIds = new HashSet<>();
            for (DatLich dl : activeBookings) {
                dl.setTrangThai("DA_HUY");
                datLichRepository.save(dl);
                soDatLichDaHuy++;

                DangKyHoc dk = dl.getDangKyHoc();
                if (dk != null && dk.getDangKyId() != null
                        && refundedDangKyIds.add(dk.getDangKyId())) {
                    int currentUsed = dk.getSoBuoiDaDung() != null ? dk.getSoBuoiDaDung() : 0;
                    if (currentUsed > 0) {
                        dk.setSoBuoiDaDung(currentUsed - 1);
                        dangKyHocRepository.save(dk);
                        soBuoiDaHoan++;
                    }
                }
            }
        } else {
            boolean changedHlv = !Objects.equals(oldHlvId, targetHlv.getHlvId());
            boolean changedPhong = !Objects.equals(oldPhongId, targetPhong.getPhongId());
            boolean changedTime = !Objects.equals(oldNgay, targetNgay)
                    || !Objects.equals(oldBatDau, targetBatDau)
                    || !Objects.equals(oldKetThuc, targetKetThuc);
            boolean changedStatus = !Objects.equals(oldTrangThai, targetTrangThai);

            if (changedHlv || changedPhong || changedTime || changedStatus) {
                loaiThongBao = "DIEU_CHINH_LICH";
            }
        }

        BuoiHoc saved = buoiHocRepository.save(buoiHoc);
        BuoiHoc refreshed = buoiHocRepository.findDetailById(saved.getBuoiHocId()).orElse(saved);

        int soThongBaoDaTao = 0;
        if (loaiThongBao != null && !activeBookings.isEmpty()) {
            soThongBaoDaTao = taoThongBaoChoHocVien(
                    refreshed, activeBookings, loaiThongBao, req.getGhiChu());
        }

        String thongDiep = "HUY".equals(targetTrangThai)
                ? String.format("Đã hủy buổi học #%d, hủy %d lượt đặt lịch và hoàn %d buổi.",
                        buoiHocId, soDatLichDaHuy, soBuoiDaHoan)
                : String.format("Đã cập nhật buổi học #%d thành công.", buoiHocId);

        return AdminDieuChinhBuoiHocResponse.builder()
                .buoiHoc(toDto(refreshed))
                .soDatLichDaHuy(soDatLichDaHuy)
                .soBuoiDaHoan(soBuoiDaHoan)
                .soThongBaoDaTao(soThongBaoDaTao)
                .thongDiep(thongDiep)
                .build();
    }

    private int taoThongBaoChoHocVien(
            BuoiHoc buoiHoc,
            List<DatLich> activeBookings,
            String loaiThongBao,
            String ghiChu) {
        String tenHlv = (buoiHoc.getHuanLuyenVien() != null
                && buoiHoc.getHuanLuyenVien().getNguoiDung() != null)
                ? buoiHoc.getHuanLuyenVien().getNguoiDung().getHoTen()
                : "HLV";
        String tenPhong = buoiHoc.getPhongTap() != null
                ? buoiHoc.getPhongTap().getTenPhong()
                : "";
        String lyDoText = (ghiChu != null && !ghiChu.isBlank())
                ? "\nGhi chú/Lý do: " + ghiChu.trim()
                : "";

        boolean isCancel = "HUY_BUOI_HOC".equals(loaiThongBao);
        String tieuDe = isCancel
                ? "[Yoga Studio] Thông báo hủy buổi học: " + buoiHoc.getTenBuoiHoc()
                : "[Yoga Studio] Điều chỉnh lịch buổi học: " + buoiHoc.getTenBuoiHoc();

        int count = 0;
        LocalDateTime now = LocalDateTime.now();

        for (DatLich dl : activeBookings) {
            NguoiDung hv = dl.getHocVien();
            if (hv == null || hv.getEmail() == null || hv.getEmail().isBlank()) {
                continue;
            }

            String noiDung = isCancel
                    ? String.format(
                            "Xin chào %s,\nBuổi học \"%s\" vào ngày %s (%s - %s), HLV %s, phòng %s đã được hủy.%s",
                            hv.getHoTen(),
                            buoiHoc.getTenBuoiHoc(),
                            buoiHoc.getNgayHoc(),
                            buoiHoc.getGioBatDau(),
                            buoiHoc.getGioKetThuc(),
                            tenHlv,
                            tenPhong,
                            lyDoText)
                    : String.format(
                            "Xin chào %s,\nBuổi học \"%s\" đã được điều chỉnh: Ngày %s (%s - %s), HLV %s, phòng %s, trạng thái %s.%s",
                            hv.getHoTen(),
                            buoiHoc.getTenBuoiHoc(),
                            buoiHoc.getNgayHoc(),
                            buoiHoc.getGioBatDau(),
                            buoiHoc.getGioKetThuc(),
                            tenHlv,
                            tenPhong,
                            buoiHoc.getTrangThai(),
                            lyDoText);

            ThongBaoEmail email = ThongBaoEmail.builder()
                    .nguoiNhan(hv)
                    .buoiHoc(null)
                    .emailNhan(hv.getEmail())
                    .tieuDe(tieuDe)
                    .noiDung(noiDung)
                    .loaiThongBao(loaiThongBao)
                    .trangThai("CHO_GUI")
                    .soLanThu(0)
                    .ngayTao(now)
                    .build();

            thongBaoEmailRepository.save(email);
            count++;
        }
        return count;
    }

    private String resolveTrangThai(BuoiHoc b) {
        if ("HUY".equalsIgnoreCase(b.getTrangThai())) {
            return "HUY";
        }
        LocalDate ngay = b.getNgayHoc();
        LocalTime ketThuc = b.getGioKetThuc();
        if (ngay != null && ketThuc != null) {
            LocalDateTime endAt = LocalDateTime.of(ngay, ketThuc);
            if (endAt.isBefore(LocalDateTime.now())) {
                return "HOAN_THANH";
            }
        }
        return (b.getTrangThai() == null || b.getTrangThai().isBlank()) ? "SAP_TOI" : b.getTrangThai();
    }

    private BuoiHocResponse toDto(BuoiHoc b) {
        String tenHlv = (b.getHuanLuyenVien() != null && b.getHuanLuyenVien().getNguoiDung() != null)
                ? b.getHuanLuyenVien().getNguoiDung().getHoTen()
                : ("HLV #" + b.getHuanLuyenVien().getHlvId());

        return BuoiHocResponse.builder()
                .buoiHocId(b.getBuoiHocId())
                .tenBuoiHoc(b.getTenBuoiHoc())
                .ngayHoc(b.getNgayHoc())
                .gioBatDau(b.getGioBatDau())
                .gioKetThuc(b.getGioKetThuc())
                .phongId(b.getPhongTap().getPhongId())
                .tenPhong(b.getPhongTap().getTenPhong())
                .hlvId(b.getHuanLuyenVien().getHlvId())
                .tenHlv(tenHlv)
                .loaiLich(b.getLoaiLich())
                .trangThai(resolveTrangThai(b))
                .build();
    }
}