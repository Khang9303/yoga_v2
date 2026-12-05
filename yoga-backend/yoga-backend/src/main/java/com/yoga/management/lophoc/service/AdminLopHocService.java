package com.yoga.management.lophoc.service;

import com.yoga.management.common.exception.ResourceNotFoundException;
import com.yoga.management.danhmuc.entity.KhoaHoc;
import com.yoga.management.danhmuc.entity.PhongTap;
import com.yoga.management.danhmuc.repository.KhoaHocRepository;
import com.yoga.management.danhmuc.repository.PhongTapRepository;
import com.yoga.management.lophoc.dto.AdminCreateLopHocRequest;
import com.yoga.management.lophoc.dto.AdminUpdateLopHocRequest;
import com.yoga.management.lophoc.dto.BuoiHocResponse;
import com.yoga.management.lophoc.dto.LopHocResponse;
import com.yoga.management.lophoc.dto.XungDotLichItem;
import com.yoga.management.lophoc.entity.BuoiHoc;
import com.yoga.management.lophoc.entity.LopHoc;
import com.yoga.management.lophoc.repository.BuoiHocRepository;
import com.yoga.management.lophoc.repository.LopHocRepository;
import com.yoga.management.nguoidung.entity.HuanLuyenVien;
import com.yoga.management.nguoidung.entity.LichRanhHlv;
import com.yoga.management.nguoidung.repository.HuanLuyenVienRepository;
import com.yoga.management.nguoidung.repository.LichRanhHlvRepository;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class AdminLopHocService {

    private final LopHocRepository lopHocRepository;
    private final BuoiHocRepository buoiHocRepository;
    private final KhoaHocRepository khoaHocRepository;
    private final HuanLuyenVienRepository huanLuyenVienRepository;
    private final PhongTapRepository phongTapRepository;
    private final LichRanhHlvRepository lichRanhHlvRepository;

    @Transactional(readOnly = true)
    public Page<LopHocResponse> getDanhSachLopHoc(
            String keyword, String trangThai, Pageable pageable) {
        String cleanKeyword = (keyword != null) ? keyword.trim() : null;
        String cleanStatus = (trangThai != null) ? trangThai.trim() : null;
        return lopHocRepository
                .searchAdminLopHoc(cleanKeyword, cleanStatus, pageable)
                .map(lop -> toResponse(lop, false, List.of()));
    }

    @Transactional(readOnly = true)
    public LopHocResponse getChiTietLopHoc(Integer lopHocId) {
        LopHoc lop = findLopOrThrow(lopHocId);
        return toResponse(lop, true, List.of());
    }

    @Transactional
    public LopHocResponse createAndGenerateLopHoc(AdminCreateLopHocRequest request) {
        if (!request.getGioKetThuc().isAfter(request.getGioBatDau())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Giờ kết thúc phải lớn hơn giờ bắt đầu");
        }

        KhoaHoc khoaHoc = khoaHocRepository.findById(request.getKhoaHocId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy khóa học #" + request.getKhoaHocId()));

        if (!"NHOM".equalsIgnoreCase(khoaHoc.getLoaiKhoaHoc())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Chỉ khóa học loại NHOM mới được mở lớp nhóm và sinh lịch");
        }

        HuanLuyenVien hlv = huanLuyenVienRepository.findById(request.getHlvId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy HLV #" + request.getHlvId()));

        PhongTap phong = phongTapRepository.findById(request.getPhongId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy phòng tập #" + request.getPhongId()));

        if (phong.getSucChua() != null && request.getSoHocVienToiDa() > phong.getSucChua()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Sĩ số tối đa (" + request.getSoHocVienToiDa()
                            + ") vượt quá sức chứa phòng (" + phong.getSucChua() + ")");
        }

        Set<Integer> thuSet = normalizeThuList(request.getThuTrongTuan());
        String normalizedThuStr = thuSet.stream()
                .map(String::valueOf)
                .collect(Collectors.joining(","));

        String mode = (request.getXuLyXungDot() == null || request.getXuLyXungDot().isBlank())
                ? "DUNG"
                : request.getXuLyXungDot().trim().toUpperCase();

        LopHoc lop = LopHoc.builder()
                .khoaHoc(khoaHoc)
                .huanLuyenVien(hlv)
                .phongTap(phong)
                .tenLop(request.getTenLop().trim())
                .ngayBatDau(request.getNgayBatDau())
                .thuTrongTuan(normalizedThuStr)
                .gioBatDau(request.getGioBatDau())
                .gioKetThuc(request.getGioKetThuc())
                .soHocVienToiDa(request.getSoHocVienToiDa())
                .trangThai("MO_DANG_KY")
                .build();

        LopHoc savedLop = lopHocRepository.save(lop);

        int tongSoBuoi = khoaHoc.getTongSoBuoi();
        List<LichRanhHlv> ranhCuaHlv =
                lichRanhHlvRepository.findAllByHlvIdOrderByThuAndGio(hlv.getHlvId());

        List<BuoiHoc> createdSessions = new ArrayList<>(tongSoBuoi);
        List<XungDotLichItem> conflicts = new ArrayList<>();

        LocalDate cursor = request.getNgayBatDau();
        int guardDays = 0;
        int maxGuardDays = Math.max(365, tongSoBuoi * 21);

        while (createdSessions.size() < tongSoBuoi && guardDays < maxGuardDays) {
            int dayCode = toStudioDayOfWeek(cursor.getDayOfWeek());
            if (thuSet.contains(dayCode)) {
                String conflictReason = findConflictReason(
                        hlv.getHlvId(),
                        phong.getPhongId(),
                        ranhCuaHlv,
                        dayCode,
                        cursor,
                        request.getGioBatDau(),
                        request.getGioKetThuc());

                if (conflictReason != null) {
                    conflicts.add(XungDotLichItem.builder()
                            .ngay(cursor)
                            .lyDo(conflictReason)
                            .build());

                    if ("DUNG".equals(mode)) {
                        throw new ResponseStatusException(
                                HttpStatus.CONFLICT,
                                "Xung đột lịch vào ngày " + cursor + ": " + conflictReason);
                    }
                } else {
                    int soBuoiHienTai = createdSessions.size() + 1;
                    String initialStatus = computeStatusByTime(
                            "SAP_TOI", cursor, request.getGioKetThuc());
                    BuoiHoc buoi = BuoiHoc.builder()
                            .lopHoc(savedLop)
                            .huanLuyenVien(hlv)
                            .phongTap(phong)
                            .tenBuoiHoc(savedLop.getTenLop() + " - Buổi " + soBuoiHienTai)
                            .ngayHoc(cursor)
                            .gioBatDau(request.getGioBatDau())
                            .gioKetThuc(request.getGioKetThuc())
                            .loaiLich("NHOM")
                            .trangThai(initialStatus)
                            .build();
                    createdSessions.add(buoi);
                }
            }
            cursor = cursor.plusDays(1);
            guardDays++;
        }

        if (createdSessions.size() < tongSoBuoi) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Không thể sinh đủ " + tongSoBuoi + " buổi học hợp lệ");
        }

        buoiHocRepository.saveAll(createdSessions);
        return toResponse(savedLop, true, conflicts);
    }

    @Transactional
    public LopHocResponse updateTrangThaiLop(Integer lopHocId, String trangThaiMoi) {
        LopHoc lop = findLopOrThrow(lopHocId);
        lop.setTrangThai(trangThaiMoi.trim().toUpperCase());
        LopHoc saved = lopHocRepository.save(lop);
        return toResponse(saved, false, List.of());
    }

    @Transactional
    public LopHocResponse updateLopHoc(Integer lopHocId, AdminUpdateLopHocRequest request) {
        LopHoc lop = findLopOrThrow(lopHocId);

        if (!request.getGioKetThuc().isAfter(request.getGioBatDau())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Giờ kết thúc phải lớn hơn giờ bắt đầu");
        }

        HuanLuyenVien hlv = huanLuyenVienRepository.findById(request.getHlvId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy HLV #" + request.getHlvId()));

        PhongTap phong = phongTapRepository.findById(request.getPhongId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy phòng tập #" + request.getPhongId()));

        if (phong.getSucChua() != null && request.getSoHocVienToiDa() > phong.getSucChua()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Sĩ số tối đa (" + request.getSoHocVienToiDa()
                            + ") vượt quá sức chứa phòng (" + phong.getSucChua() + ")");
        }

        Set<Integer> thuSet = normalizeThuList(request.getThuTrongTuan());
        String normalizedThuStr = thuSet.stream()
                .map(String::valueOf)
                .collect(Collectors.joining(","));

        String mode = (request.getXuLyXungDot() == null || request.getXuLyXungDot().isBlank())
                ? "DUNG"
                : request.getXuLyXungDot().trim().toUpperCase();

        lop.setHuanLuyenVien(hlv);
        lop.setPhongTap(phong);
        lop.setTenLop(request.getTenLop().trim());
        lop.setNgayBatDau(request.getNgayBatDau());
        lop.setThuTrongTuan(normalizedThuStr);
        lop.setGioBatDau(request.getGioBatDau());
        lop.setGioKetThuc(request.getGioKetThuc());
        lop.setSoHocVienToiDa(request.getSoHocVienToiDa());

        LopHoc savedLop = lopHocRepository.save(lop);

        List<LichRanhHlv> ranhCuaHlv =
                lichRanhHlvRepository.findAllByHlvIdOrderByThuAndGio(hlv.getHlvId());
        List<BuoiHoc> allSessions =
                buoiHocRepository.findAllByLopHoc_LopHocIdOrderByNgayHocAscGioBatDauAsc(lopHocId);

        // Chỉ giữ cố định các buổi bị HUY; các buổi khác sẽ tính lại ngày/giờ và trạng thái theo thời điểm mới
        List<BuoiHoc> cancelledSessions = allSessions.stream()
                .filter(b -> "HUY".equalsIgnoreCase(b.getTrangThai()))
                .toList();
        List<BuoiHoc> rescheduledSessions = allSessions.stream()
                .filter(b -> !"HUY".equalsIgnoreCase(b.getTrangThai()))
                .toList();

        Set<LocalDate> cancelledDates = cancelledSessions.stream()
                .map(BuoiHoc::getNgayHoc)
                .collect(Collectors.toSet());

        int tongSoBuoi = savedLop.getKhoaHoc() != null && savedLop.getKhoaHoc().getTongSoBuoi() != null
                ? savedLop.getKhoaHoc().getTongSoBuoi()
                : allSessions.size();
        int neededCount = Math.max(0, tongSoBuoi - cancelledSessions.size());

        List<LocalDate> candidateDates = new ArrayList<>();
        LocalDate cursor = request.getNgayBatDau();
        int safetyGuard = 0;
        while (candidateDates.size() < neededCount && safetyGuard < 1500) {
            int dayCode = toStudioDayOfWeek(cursor.getDayOfWeek());
            if (thuSet.contains(dayCode) && !cancelledDates.contains(cursor)) {
                candidateDates.add(cursor);
            }
            cursor = cursor.plusDays(1);
            safetyGuard++;
        }

        List<XungDotLichItem> conflicts = new ArrayList<>();
        List<BuoiHoc> finalRescheduled = new ArrayList<>();

        for (int i = 0; i < candidateDates.size(); i++) {
            LocalDate targetDate = candidateDates.get(i);
            int dayCode = toStudioDayOfWeek(targetDate.getDayOfWeek());
            Integer existingId = i < rescheduledSessions.size()
                    ? rescheduledSessions.get(i).getBuoiHocId()
                    : null;

            String conflictReason = findConflictReasonExcludingSelf(
                    existingId,
                    hlv.getHlvId(),
                    phong.getPhongId(),
                    ranhCuaHlv,
                    dayCode,
                    targetDate,
                    request.getGioBatDau(),
                    request.getGioKetThuc());

            if (conflictReason != null) {
                conflicts.add(XungDotLichItem.builder()
                        .ngay(targetDate)
                        .lyDo(conflictReason)
                        .build());

                if ("DUNG".equals(mode)) {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT,
                            "Xung đột lịch buổi ngày " + targetDate + ": " + conflictReason);
                }
            } else {
                BuoiHoc session = i < rescheduledSessions.size()
                        ? rescheduledSessions.get(i)
                        : new BuoiHoc();
                session.setLopHoc(savedLop);
                session.setHuanLuyenVien(hlv);
                session.setPhongTap(phong);
                session.setNgayHoc(targetDate);
                session.setGioBatDau(request.getGioBatDau());
                session.setGioKetThuc(request.getGioKetThuc());
                if (session.getLoaiLich() == null) {
                    session.setLoaiLich("NHOM");
                }
                session.setTrangThai(
                        computeStatusByTime("SAP_TOI", targetDate, request.getGioKetThuc()));
                finalRescheduled.add(session);
            }
        }

        List<BuoiHoc> toDelete = new ArrayList<>();
        for (int i = finalRescheduled.size(); i < rescheduledSessions.size(); i++) {
            toDelete.add(rescheduledSessions.get(i));
        }
        if (!toDelete.isEmpty()) {
            buoiHocRepository.deleteAll(toDelete);
        }

        List<BuoiHoc> combined = new ArrayList<>();
        combined.addAll(cancelledSessions);
        combined.addAll(finalRescheduled);
        combined.sort(Comparator.comparing(BuoiHoc::getNgayHoc)
                .thenComparing(BuoiHoc::getGioBatDau));

        for (int idx = 0; idx < combined.size(); idx++) {
            BuoiHoc item = combined.get(idx);
            item.setTenBuoiHoc(savedLop.getTenLop() + " - Buổi " + (idx + 1));
        }

        buoiHocRepository.saveAll(combined);
        return toResponse(savedLop, true, conflicts);
    }

    private String computeStatusByTime(
            String currentStatus, LocalDate ngayHoc, LocalTime gioKetThuc) {
        if ("HUY".equalsIgnoreCase(currentStatus)) {
            return "HUY";
        }
        if (ngayHoc != null && gioKetThuc != null) {
            LocalDateTime endDateTime = LocalDateTime.of(ngayHoc, gioKetThuc);
            if (endDateTime.isBefore(LocalDateTime.now())) {
                return "HOAN_THANH";
            }
            return "SAP_TOI";
        }
        return (currentStatus == null || currentStatus.isBlank()) ? "SAP_TOI" : currentStatus;
    }

    private String resolveTrangThaiBuoiHoc(BuoiHoc buoi) {
        return computeStatusByTime(
                buoi.getTrangThai(), buoi.getNgayHoc(), buoi.getGioKetThuc());
    }

    private String resolveTrangThaiLopHoc(LopHoc lop, List<BuoiHoc> sessions) {
        String raw = lop.getTrangThai();
        if ("HUY".equalsIgnoreCase(raw)) {
            return "HUY";
        }

        LocalDate today = LocalDate.now();
        if (lop.getNgayBatDau() != null && today.isBefore(lop.getNgayBatDau())) {
            return "MO_DANG_KY";
        }

        if (!sessions.isEmpty()) {
            boolean allEnded = sessions.stream()
                    .map(this::resolveTrangThaiBuoiHoc)
                    .allMatch(st -> "HOAN_THANH".equalsIgnoreCase(st) || "HUY".equalsIgnoreCase(st));
            if (allEnded) {
                return "KET_THUC";
            }
        }

        if (lop.getNgayBatDau() != null && !today.isBefore(lop.getNgayBatDau())) {
            return "DANG_DIEN_RA";
        }

        return (raw == null || raw.isBlank()) ? "MO_DANG_KY" : raw;
    }

    private String findConflictReasonExcludingSelf(
            Integer selfBuoiHocId,
            Integer hlvId,
            Integer phongId,
            List<LichRanhHlv> ranhList,
            int thu,
            LocalDate ngayHoc,
            LocalTime start,
            LocalTime end) {
        boolean inWorkingSchedule = ranhList.stream()
                .filter(r -> r.getThu() != null && r.getThu() == thu)
                .anyMatch(r -> !start.isBefore(r.getGioBatDau()) && !end.isAfter(r.getGioKetThuc()));

        if (!inWorkingSchedule) {
            return "Ngoài khung giờ làm việc định kỳ của HLV (Thứ " + thu + ")";
        }

        for (BuoiHoc b : buoiHocRepository.findActiveByHlvAndNgay(hlvId, ngayHoc)) {
            if (selfBuoiHocId != null && selfBuoiHocId.equals(b.getBuoiHocId())) {
                continue;
            }
            if (isOverlapping(start, end, b.getGioBatDau(), b.getGioKetThuc())) {
                return "HLV trùng lịch với ca " + b.getGioBatDau() + " - " + b.getGioKetThuc();
            }
        }

        for (BuoiHoc b : buoiHocRepository.findActiveByPhongAndNgay(phongId, ngayHoc)) {
            if (selfBuoiHocId != null && selfBuoiHocId.equals(b.getBuoiHocId())) {
                continue;
            }
            if (isOverlapping(start, end, b.getGioBatDau(), b.getGioKetThuc())) {
                return "Phòng tập trùng lịch với ca " + b.getGioBatDau() + " - " + b.getGioKetThuc();
            }
        }

        return null;
    }

    private String findConflictReason(
            Integer hlvId,
            Integer phongId,
            List<LichRanhHlv> ranhList,
            int thu,
            LocalDate ngayHoc,
            LocalTime start,
            LocalTime end) {
        boolean inWorkingSchedule = ranhList.stream()
                .filter(r -> r.getThu() != null && r.getThu() == thu)
                .anyMatch(r -> !start.isBefore(r.getGioBatDau()) && !end.isAfter(r.getGioKetThuc()));

        if (!inWorkingSchedule) {
            return "Ngoài khung giờ làm việc định kỳ của HLV (Thứ " + thu + ")";
        }

        List<BuoiHoc> hlvSessions = buoiHocRepository.findActiveByHlvAndNgay(hlvId, ngayHoc);
        for (BuoiHoc b : hlvSessions) {
            if (isOverlapping(start, end, b.getGioBatDau(), b.getGioKetThuc())) {
                return "HLV trùng lịch với ca " + b.getGioBatDau() + " - " + b.getGioKetThuc();
            }
        }

        List<BuoiHoc> roomSessions = buoiHocRepository.findActiveByPhongAndNgay(phongId, ngayHoc);
        for (BuoiHoc b : roomSessions) {
            if (isOverlapping(start, end, b.getGioBatDau(), b.getGioKetThuc())) {
                return "Phòng tập trùng lịch với ca " + b.getGioBatDau() + " - " + b.getGioKetThuc();
            }
        }

        return null;
    }

    private boolean isOverlapping(
            LocalTime startA, LocalTime endA, LocalTime startB, LocalTime endB) {
        return startA.isBefore(endB) && endA.isAfter(startB);
    }

    private Set<Integer> normalizeThuList(List<Integer> rawDays) {
        Set<Integer> result = new LinkedHashSet<>();
        for (Integer d : rawDays) {
            if (d == null || d < 2 || d > 8) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST, "Thứ trong tuần phải nằm trong khoảng 2..8");
            }
            result.add(d);
        }
        return result.stream().sorted().collect(Collectors.toCollection(LinkedHashSet::new));
    }

    private int toStudioDayOfWeek(DayOfWeek dayOfWeek) {
        return switch (dayOfWeek) {
            case MONDAY -> 2;
            case TUESDAY -> 3;
            case WEDNESDAY -> 4;
            case THURSDAY -> 5;
            case FRIDAY -> 6;
            case SATURDAY -> 7;
            case SUNDAY -> 8;
        };
    }

    private LopHoc findLopOrThrow(Integer lopHocId) {
        return lopHocRepository.findById(lopHocId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy lớp học #" + lopHocId));
    }

    private LopHocResponse toResponse(
            LopHoc lop, boolean includeSessions, List<XungDotLichItem> conflicts) {
        List<BuoiHoc> sessions =
                buoiHocRepository.findAllByLopHoc_LopHocIdOrderByNgayHocAscGioBatDauAsc(
                        lop.getLopHocId());

        String tenHlv = (lop.getHuanLuyenVien() != null
                && lop.getHuanLuyenVien().getNguoiDung() != null)
                ? lop.getHuanLuyenVien().getNguoiDung().getHoTen()
                : ("HLV #" + lop.getHuanLuyenVien().getHlvId());

        List<BuoiHocResponse> sessionDtos = new ArrayList<>();
        if (includeSessions) {
            for (int i = 0; i < sessions.size(); i++) {
                BuoiHoc b = sessions.get(i);
                sessionDtos.add(BuoiHocResponse.builder()
                        .buoiHocId(b.getBuoiHocId())
                        .soBuoi(i + 1)
                        .tenBuoiHoc(b.getTenBuoiHoc())
                        .ngayHoc(b.getNgayHoc())
                        .gioBatDau(b.getGioBatDau())
                        .gioKetThuc(b.getGioKetThuc())
                        .phongId(b.getPhongTap().getPhongId())
                        .tenPhong(b.getPhongTap().getTenPhong())
                        .hlvId(b.getHuanLuyenVien().getHlvId())
                        .tenHlv(tenHlv)
                        .loaiLich(b.getLoaiLich())
                        .trangThai(resolveTrangThaiBuoiHoc(b))
                        .build());
            }
        }

        return LopHocResponse.builder()
                .lopHocId(lop.getLopHocId())
                .khoaHocId(lop.getKhoaHoc().getKhoaHocId())
                .tenKhoaHoc(lop.getKhoaHoc().getTenKhoaHoc())
                .hlvId(lop.getHuanLuyenVien().getHlvId())
                .tenHlv(tenHlv)
                .phongId(lop.getPhongTap().getPhongId())
                .tenPhong(lop.getPhongTap().getTenPhong())
                .tenLop(lop.getTenLop())
                .ngayBatDau(lop.getNgayBatDau())
                .thuTrongTuan(lop.getThuTrongTuan())
                .gioBatDau(lop.getGioBatDau())
                .gioKetThuc(lop.getGioKetThuc())
                .tongSoBuoi(lop.getKhoaHoc().getTongSoBuoi())
                .soHocVienToiDa(lop.getSoHocVienToiDa())
                .trangThai(resolveTrangThaiLopHoc(lop, sessions))
                .soBuoiDaSinh(sessions.size())
                .xungDot(conflicts)
                .buoiHocs(sessionDtos)
                .build();
    }
}