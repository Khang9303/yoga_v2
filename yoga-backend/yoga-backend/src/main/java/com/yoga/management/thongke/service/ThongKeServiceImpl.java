package com.yoga.management.thongke.service;

import com.yoga.management.dangky.entity.ThanhToan;
import com.yoga.management.dangky.repository.DangKyHocRepository;
import com.yoga.management.lophoc.entity.LopHoc;
import com.yoga.management.lophoc.repository.LopHocRepository;
import com.yoga.management.thongke.dto.DoanhThuKyItemResponse;
import com.yoga.management.thongke.dto.GiaoDichChoXacNhanItemResponse;
import com.yoga.management.thongke.dto.HoiVienMoiKyItemResponse;
import com.yoga.management.thongke.dto.LapDayLopItemResponse;
import com.yoga.management.thongke.dto.TongQuanThongKeResponse;
import com.yoga.management.thongke.dto.VanHanhThongKeResponse;
import com.yoga.management.thongke.repository.ThongKeRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ThongKeServiceImpl implements ThongKeService {

    private final ThongKeRepository thongKeRepository;
    private final DangKyHocRepository dangKyHocRepository;
    private final LopHocRepository lopHocRepository;

    @Override
    public TongQuanThongKeResponse layTongQuan(LocalDate tuNgay, LocalDate denNgay) {
        LocalDate[] range = normalizeDateRange(tuNgay, denNgay);
        LocalDate start = range[0];
        LocalDate end = range[1];

        long days = ChronoUnit.DAYS.between(start, end) + 1;
        LocalDate prevEnd = start.minusDays(1);
        LocalDate prevStart = prevEnd.minusDays(days - 1);

        LocalDateTime startDt = start.atStartOfDay();
        LocalDateTime endDt = end.atTime(LocalTime.MAX);
        LocalDateTime prevStartDt = prevStart.atStartOfDay();
        LocalDateTime prevEndDt = prevEnd.atTime(LocalTime.MAX);

        BigDecimal doanhThuKy = safeDecimal(
                thongKeRepository.sumDoanhThuThanhCong(startDt, endDt));
        BigDecimal doanhThuKyTruoc = safeDecimal(
                thongKeRepository.sumDoanhThuThanhCong(prevStartDt, prevEndDt));

        long hoiVienMoi = thongKeRepository.countHoiVienMoiInRange(startDt, endDt);
        long hoiVienMoiKyTruoc = thongKeRepository.countHoiVienMoiInRange(prevStartDt, prevEndDt);

        long dangKyMoi = thongKeRepository.countDangKyMoiInRange(startDt, endDt);
        long dangKyMoiKyTruoc = thongKeRepository.countDangKyMoiInRange(prevStartDt, prevEndDt);

        long giaoDichChoXacNhan = thongKeRepository.countGiaoDichChoXacNhanHienTai();

        List<LapDayLopItemResponse> lapDayLopList = layLapDayTheoLop();
        long tongDangKyHieuLucLop = lapDayLopList.stream()
                .mapToLong(item -> item.getDaDangKy() != null ? item.getDaDangKy() : 0L)
                .sum();
        long tongSucChuaLop = lapDayLopList.stream()
                .mapToLong(item -> item.getSoHocVienToiDa() != null ? item.getSoHocVienToiDa() : 0L)
                .sum();
        double tyLeLapDayLop = tongSucChuaLop > 0
                ? roundTwoDecimals((tongDangKyHieuLucLop * 100.0) / tongSucChuaLop)
                : 0.0;

        return TongQuanThongKeResponse.builder()
                .tuNgay(start)
                .denNgay(end)
                .kyTruocTuNgay(prevStart)
                .kyTruocDenNgay(prevEnd)
                .doanhThuKy(doanhThuKy)
                .doanhThuKyTruoc(doanhThuKyTruoc)
                .doanhThuTangTruongPhanTram(calcGrowthPercent(
                        doanhThuKy.doubleValue(), doanhThuKyTruoc.doubleValue()))
                .hoiVienMoi(hoiVienMoi)
                .hoiVienMoiKyTruoc(hoiVienMoiKyTruoc)
                .hoiVienMoiTangTruongPhanTram(calcGrowthPercent(hoiVienMoi, hoiVienMoiKyTruoc))
                .dangKyMoi(dangKyMoi)
                .dangKyMoiKyTruoc(dangKyMoiKyTruoc)
                .dangKyMoiTangTruongPhanTram(calcGrowthPercent(dangKyMoi, dangKyMoiKyTruoc))
                .giaoDichChoXacNhan(giaoDichChoXacNhan)
                .tongDangKyHieuLucLop(tongDangKyHieuLucLop)
                .tongSucChuaLop(tongSucChuaLop)
                .tyLeLapDayLopPhanTram(tyLeLapDayLop)
                .build();
    }

    @Override
    public List<DoanhThuKyItemResponse> layDoanhThuTheoKy(
            LocalDate tuNgay, LocalDate denNgay, String nhom) {
        LocalDate[] range = normalizeDateRange(tuNgay, denNgay);
        LocalDate start = range[0];
        LocalDate end = range[1];
        String groupMode = normalizeGroupMode(nhom);

        long days = ChronoUnit.DAYS.between(start, end) + 1;
        LocalDate prevEnd = start.minusDays(1);
        LocalDate prevStart = prevEnd.minusDays(days - 1);

        List<ThanhToan> currentPayments = thongKeRepository.findAllThanhToanThanhCongInRange(
                start.atStartOfDay(), end.atTime(LocalTime.MAX));
        List<ThanhToan> prevPayments = thongKeRepository.findAllThanhToanThanhCongInRange(
                prevStart.atStartOfDay(), prevEnd.atTime(LocalTime.MAX));

        Map<String, BigDecimal> curRevenueMap = new LinkedHashMap<>();
        Map<String, Long> curCountMap = new LinkedHashMap<>();
        for (ThanhToan tt : currentPayments) {
            LocalDate effectiveDate = tt.getNgayXacNhan() != null
                    ? tt.getNgayXacNhan().toLocalDate()
                    : tt.getNgayThanhToan().toLocalDate();
            String bucket = formatBucket(effectiveDate, groupMode);
            curRevenueMap.merge(bucket, safeDecimal(tt.getSoTien()), BigDecimal::add);
            curCountMap.merge(bucket, 1L, Long::sum);
        }

        Map<String, BigDecimal> prevRevenueMap = new LinkedHashMap<>();
        for (ThanhToan tt : prevPayments) {
            LocalDate effectiveDate = tt.getNgayXacNhan() != null
                    ? tt.getNgayXacNhan().toLocalDate()
                    : tt.getNgayThanhToan().toLocalDate();
            String bucket = formatBucket(effectiveDate, groupMode);
            prevRevenueMap.merge(bucket, safeDecimal(tt.getSoTien()), BigDecimal::add);
        }

        List<String> buckets = buildBuckets(start, end, groupMode);
        List<String> prevBuckets = buildBuckets(prevStart, prevEnd, groupMode);

        BigDecimal totalPrevFallback = prevRevenueMap.values().stream()
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        int prevBucketCount = Math.max(1, prevBuckets.size());
        BigDecimal avgPrevPerBucket = totalPrevFallback.divide(
                BigDecimal.valueOf(prevBucketCount), 0, RoundingMode.HALF_UP);

        List<DoanhThuKyItemResponse> result = new ArrayList<>();
        for (int i = 0; i < buckets.size(); i++) {
            String bucket = buckets.get(i);
            BigDecimal prevVal = BigDecimal.ZERO;
            if (i < prevBuckets.size()) {
                prevVal = prevRevenueMap.getOrDefault(prevBuckets.get(i), BigDecimal.ZERO);
            } else if (!prevBuckets.isEmpty()) {
                prevVal = avgPrevPerBucket;
            }
            result.add(DoanhThuKyItemResponse.builder()
                    .mocThoiGian(bucket)
                    .doanhThu(curRevenueMap.getOrDefault(bucket, BigDecimal.ZERO))
                    .doanhThuKyTruoc(prevVal)
                    .soGiaoDich(curCountMap.getOrDefault(bucket, 0L))
                    .build());
        }
        return result;
    }

    @Override
    public List<HoiVienMoiKyItemResponse> layHoiVienMoiTheoKy(
            LocalDate tuNgay, LocalDate denNgay, String nhom) {
        LocalDate[] range = normalizeDateRange(tuNgay, denNgay);
        LocalDate start = range[0];
        LocalDate end = range[1];
        String groupMode = normalizeGroupMode(nhom);

        long days = ChronoUnit.DAYS.between(start, end) + 1;
        LocalDate prevEnd = start.minusDays(1);
        LocalDate prevStart = prevEnd.minusDays(days - 1);

        List<LocalDateTime> curDates = thongKeRepository.findNgayTaoHoiVienMoiInRange(
                start.atStartOfDay(), end.atTime(LocalTime.MAX));
        List<LocalDateTime> prevDates = thongKeRepository.findNgayTaoHoiVienMoiInRange(
                prevStart.atStartOfDay(), prevEnd.atTime(LocalTime.MAX));

        Map<String, Long> curMap = new LinkedHashMap<>();
        for (LocalDateTime dt : curDates) {
            String bucket = formatBucket(dt.toLocalDate(), groupMode);
            curMap.merge(bucket, 1L, Long::sum);
        }

        Map<String, Long> prevMap = new LinkedHashMap<>();
        for (LocalDateTime dt : prevDates) {
            String bucket = formatBucket(dt.toLocalDate(), groupMode);
            prevMap.merge(bucket, 1L, Long::sum);
        }

        List<String> buckets = buildBuckets(start, end, groupMode);
        List<String> prevBuckets = buildBuckets(prevStart, prevEnd, groupMode);

        List<HoiVienMoiKyItemResponse> result = new ArrayList<>();
        for (int i = 0; i < buckets.size(); i++) {
            String bucket = buckets.get(i);
            long prevCount = i < prevBuckets.size()
                    ? prevMap.getOrDefault(prevBuckets.get(i), 0L)
                    : 0L;
            result.add(HoiVienMoiKyItemResponse.builder()
                    .mocThoiGian(bucket)
                    .soHoiVienMoi(curMap.getOrDefault(bucket, 0L))
                    .soHoiVienMoiKyTruoc(prevCount)
                    .build());
        }
        return result;
    }

    @Override
    public List<LapDayLopItemResponse> layLapDayTheoLop() {
        List<LopHoc> activeClasses = lopHocRepository.findAll().stream()
                .filter(l -> "MO_DANG_KY".equals(l.getTrangThai())
                        || "DANG_DIEN_RA".equals(l.getTrangThai()))
                .toList();

        LocalDateTime now = LocalDateTime.now();
        List<LapDayLopItemResponse> list = new ArrayList<>();

        for (LopHoc lop : activeClasses) {
            long daDangKy = dangKyHocRepository.countActiveRegistrationsByLopHocId(
                    lop.getLopHocId(), now);
            int maxSeats = lop.getSoHocVienToiDa() != null ? lop.getSoHocVienToiDa() : 0;
            double pct = maxSeats > 0
                    ? roundTwoDecimals((daDangKy * 100.0) / maxSeats)
                    : 0.0;

            list.add(LapDayLopItemResponse.builder()
                    .lopHocId(lop.getLopHocId())
                    .tenLop(lop.getTenLop())
                    .tenKhoaHoc(lop.getKhoaHoc() != null ? lop.getKhoaHoc().getTenKhoaHoc() : "")
                    .trangThai(lop.getTrangThai())
                    .daDangKy(daDangKy)
                    .soHocVienToiDa(maxSeats)
                    .tyLeLapDayPhanTram(pct)
                    .duoiNguong50(pct < 50.0)
                    .build());
        }
        return list;
    }

    @Override
    public List<GiaoDichChoXacNhanItemResponse> layGiaoDichChoXacNhanGanNhat(int limit) {
        int safeLimit = limit <= 0 ? 5 : Math.min(limit, 20);
        List<ThanhToan> rows = thongKeRepository.findTopGiaoDichChoXacNhan(
                PageRequest.of(0, safeLimit));

        return rows.stream()
                .map(tt -> GiaoDichChoXacNhanItemResponse.builder()
                        .thanhToanId(tt.getThanhToanId())
                        .dangKyId(tt.getDangKyHoc() != null ? tt.getDangKyHoc().getDangKyId() : null)
                        .tenHocVien(tt.getDangKyHoc() != null && tt.getDangKyHoc().getHocVien() != null
                                ? tt.getDangKyHoc().getHocVien().getHoTen()
                                : "")
                        .emailHocVien(tt.getDangKyHoc() != null && tt.getDangKyHoc().getHocVien() != null
                                ? tt.getDangKyHoc().getHocVien().getEmail()
                                : "")
                        .tenKhoaHoc(tt.getDangKyHoc() != null && tt.getDangKyHoc().getKhoaHoc() != null
                                ? tt.getDangKyHoc().getKhoaHoc().getTenKhoaHoc()
                                : "")
                        .tenLop(tt.getDangKyHoc() != null && tt.getDangKyHoc().getLopHoc() != null
                                ? tt.getDangKyHoc().getLopHoc().getTenLop()
                                : "Gói 1-on-1")
                        .soTien(safeDecimal(tt.getSoTien()))
                        .phuongThucThanhToan(tt.getPhuongThucThanhToan())
                        .maGiaoDich(tt.getMaGiaoDich())
                        .ngayThanhToan(tt.getNgayThanhToan())
                        .build())
                .toList();
    }

    @Override
    public VanHanhThongKeResponse layVanHanh(LocalDate tuNgay, LocalDate denNgay) {
        LocalDate[] range = normalizeDateRange(tuNgay, denNgay);
        LocalDate start = range[0];
        LocalDate end = range[1];

        LocalDateTime startDt = start.atStartOfDay();
        LocalDateTime endDt = end.atTime(LocalTime.MAX);

        long tongBuoi = thongKeRepository.countBuoiHocInRange(start, end);
        long soBuoiHuy = thongKeRepository.countBuoiHocHuyInRange(start, end);
        double tyLeHuy = tongBuoi > 0
                ? roundTwoDecimals((soBuoiHuy * 100.0) / tongBuoi)
                : 0.0;

        List<ThanhToan> paidList = thongKeRepository.findAllThanhToanThanhCongInRange(
                startDt, endDt);

        Map<String, Long> methodCountMap = new LinkedHashMap<>();
        Map<String, BigDecimal> methodAmountMap = new LinkedHashMap<>();
        Map<Integer, String> courseNameMap = new LinkedHashMap<>();
        Map<Integer, Long> courseRegCountMap = new LinkedHashMap<>();
        Map<Integer, BigDecimal> courseRevenueMap = new LinkedHashMap<>();

        for (ThanhToan tt : paidList) {
            String pt = tt.getPhuongThucThanhToan() != null
                    ? tt.getPhuongThucThanhToan()
                    : "KHAC";
            BigDecimal amt = safeDecimal(tt.getSoTien());
            methodCountMap.merge(pt, 1L, Long::sum);
            methodAmountMap.merge(pt, amt, BigDecimal::add);

            if (tt.getDangKyHoc() != null && tt.getDangKyHoc().getKhoaHoc() != null) {
                Integer khId = tt.getDangKyHoc().getKhoaHoc().getKhoaHocId();
                String khName = tt.getDangKyHoc().getKhoaHoc().getTenKhoaHoc();
                courseNameMap.putIfAbsent(khId, khName);
                courseRegCountMap.merge(khId, 1L, Long::sum);
                courseRevenueMap.merge(khId, amt, BigDecimal::add);
            }
        }

        List<VanHanhThongKeResponse.PhuongThucThanhToanItem> theoPt = methodAmountMap.entrySet()
                .stream()
                .map(e -> VanHanhThongKeResponse.PhuongThucThanhToanItem.builder()
                        .phuongThucThanhToan(e.getKey())
                        .soGiaoDich(methodCountMap.getOrDefault(e.getKey(), 0L))
                        .tongTien(e.getValue())
                        .build())
                .toList();

        List<VanHanhThongKeResponse.DoanhThuKhoaHocItem> theoKh = courseRevenueMap.entrySet()
                .stream()
                .map(e -> VanHanhThongKeResponse.DoanhThuKhoaHocItem.builder()
                        .khoaHocId(e.getKey())
                        .tenKhoaHoc(courseNameMap.getOrDefault(e.getKey(), ""))
                        .soLuotDangKy(courseRegCountMap.getOrDefault(e.getKey(), 0L))
                        .doanhThu(e.getValue())
                        .build())
                .sorted((a, b) -> b.getDoanhThu().compareTo(a.getDoanhThu()))
                .toList();

        LocalDateTime now = LocalDateTime.now();
        List<VanHanhThongKeResponse.LopNoiBatItem> lopNoiBat = lopHocRepository.findAll()
                .stream()
                .map(lop -> VanHanhThongKeResponse.LopNoiBatItem.builder()
                        .lopHocId(lop.getLopHocId())
                        .tenLop(lop.getTenLop())
                        .tenKhoaHoc(lop.getKhoaHoc() != null
                                ? lop.getKhoaHoc().getTenKhoaHoc()
                                : "")
                        .trangThai(lop.getTrangThai())
                        .soHocVienHieuLuc(dangKyHocRepository
                                .countActiveRegistrationsByLopHocId(lop.getLopHocId(), now))
                        .soHocVienToiDa(lop.getSoHocVienToiDa())
                        .build())
                .sorted((a, b) -> Long.compare(
                        b.getSoHocVienHieuLuc() != null ? b.getSoHocVienHieuLuc() : 0L,
                        a.getSoHocVienHieuLuc() != null ? a.getSoHocVienHieuLuc() : 0L))
                .limit(5)
                .toList();

        long soEmailThatBai = thongKeRepository.countEmailThatBai();
        List<VanHanhThongKeResponse.EmailLoiItem> emailLoi = thongKeRepository
                .findTopEmailThatBai(PageRequest.of(0, 5))
                .stream()
                .map(tb -> VanHanhThongKeResponse.EmailLoiItem.builder()
                        .thongBaoId(tb.getThongBaoId())
                        .emailNhan(tb.getEmailNhan())
                        .loaiThongBao(tb.getLoaiThongBao())
                        .tieuDe(tb.getTieuDe())
                        .loiGui(tb.getLoiGui())
                        .ngayTao(tb.getNgayTao())
                        .build())
                .toList();

        return VanHanhThongKeResponse.builder()
                .tuNgay(start)
                .denNgay(end)
                .tongBuoiHoc(tongBuoi)
                .soBuoiHuy(soBuoiHuy)
                .tyLeHuyBuoiPhanTram(tyLeHuy)
                .soEmailThatBai(soEmailThatBai)
                .danhSachEmailThatBai(emailLoi)
                .theoPhuongThucThanhToan(theoPt)
                .theoKhoaHoc(theoKh)
                .lopNoiBat(lopNoiBat)
                .build();
    }

    private LocalDate[] normalizeDateRange(LocalDate tuNgay, LocalDate denNgay) {
        LocalDate end = denNgay != null ? denNgay : LocalDate.now();
        LocalDate start = tuNgay != null ? tuNgay : end.withDayOfMonth(1);
        if (start.isAfter(end)) {
            LocalDate tmp = start;
            start = end;
            end = tmp;
        }
        return new LocalDate[] {start, end};
    }

    private String normalizeGroupMode(String nhom) {
        if (nhom == null) {
            return "ngay";
        }
        return switch (nhom.trim().toLowerCase()) {
            case "thang", "month" -> "thang";
            case "quy", "quarter" -> "quy";
            default -> "ngay";
        };
    }

    private String formatBucket(LocalDate date, String groupMode) {
        return switch (groupMode) {
            case "thang" -> String.format("%04d-%02d", date.getYear(), date.getMonthValue());
            case "quy" -> {
                int quarter = ((date.getMonthValue() - 1) / 3) + 1;
                yield String.format("%04d-Q%d", date.getYear(), quarter);
            }
            default -> date.toString();
        };
    }

    private List<String> buildBuckets(LocalDate start, LocalDate end, String groupMode) {
        List<String> buckets = new ArrayList<>();
        if ("thang".equals(groupMode)) {
            LocalDate cursor = start.withDayOfMonth(1);
            LocalDate lastMonth = end.withDayOfMonth(1);
            while (!cursor.isAfter(lastMonth)) {
                buckets.add(formatBucket(cursor, "thang"));
                cursor = cursor.plusMonths(1);
            }
            return buckets;
        }
        if ("quy".equals(groupMode)) {
            int startQuarterMonth = (((start.getMonthValue() - 1) / 3) * 3) + 1;
            LocalDate cursor = LocalDate.of(start.getYear(), startQuarterMonth, 1);
            int endQuarterMonth = (((end.getMonthValue() - 1) / 3) * 3) + 1;
            LocalDate lastQuarter = LocalDate.of(end.getYear(), endQuarterMonth, 1);
            while (!cursor.isAfter(lastQuarter)) {
                buckets.add(formatBucket(cursor, "quy"));
                cursor = cursor.plusMonths(3);
            }
            return buckets;
        }
        LocalDate cursor = start;
        while (!cursor.isAfter(end)) {
            buckets.add(cursor.toString());
            cursor = cursor.plusDays(1);
        }
        return buckets;
    }

    private BigDecimal safeDecimal(BigDecimal value) {
        return value != null ? value : BigDecimal.ZERO;
    }

    private double roundTwoDecimals(double val) {
        return BigDecimal.valueOf(val)
                .setScale(2, RoundingMode.HALF_UP)
                .doubleValue();
    }

    private Double calcGrowthPercent(double current, double previous) {
        if (previous == 0.0) {
            return current > 0.0 ? 100.0 : 0.0;
        }
        return roundTwoDecimals(((current - previous) / previous) * 100.0);
    }
}