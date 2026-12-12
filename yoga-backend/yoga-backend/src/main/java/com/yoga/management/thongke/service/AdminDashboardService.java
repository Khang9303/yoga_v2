package com.yoga.management.thongke.service;

import com.yoga.management.dangky.repository.DangKyHocRepository;
import com.yoga.management.dangky.repository.DatLichRepository;
import com.yoga.management.danhmuc.entity.PhongTap;
import com.yoga.management.danhmuc.repository.PhongTapRepository;
import com.yoga.management.lophoc.entity.BuoiHoc;
import com.yoga.management.lophoc.repository.BuoiHocRepository;
import com.yoga.management.nguoidung.repository.NguoiDungRepository;
import com.yoga.management.thanhtoan.entity.HoaDon;
import com.yoga.management.thanhtoan.repository.HoaDonRepository;
import com.yoga.management.thongke.dto.AdminDashboardResponse;
import com.yoga.management.thongke.dto.DoanhThuNgayItem;
import com.yoga.management.thongke.dto.TyLeLapDayPhongItem;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AdminDashboardService {

    private final HoaDonRepository hoaDonRepository;
    private final NguoiDungRepository nguoiDungRepository;
    private final DangKyHocRepository dangKyHocRepository;
    private final PhongTapRepository phongTapRepository;
    private final BuoiHocRepository buoiHocRepository;
    private final DatLichRepository datLichRepository;

    @Transactional(readOnly = true)
    public AdminDashboardResponse getDashboard(LocalDate tuNgayParam, LocalDate denNgayParam) {
        LocalDate today = LocalDate.now();
        LocalDate tuNgay = (tuNgayParam != null) ? tuNgayParam : today.withDayOfMonth(1);
        LocalDate denNgay = (denNgayParam != null) ? denNgayParam : today;

        if (denNgay.isBefore(tuNgay)) {
            throw new IllegalArgumentException("Đến ngày phải lớn hơn hoặc bằng Từ ngày");
        }

        LocalDateTime tuThoiDiem = tuNgay.atStartOfDay();
        LocalDateTime denThoiDiem = denNgay.atTime(LocalTime.MAX);
        LocalDateTime now = LocalDateTime.now();

        // 1. Thống kê doanh thu từ HoaDon
        List<HoaDon> hoaDons = hoaDonRepository.findAllInPeriod(tuThoiDiem, denThoiDiem);
        BigDecimal tongDoanhThu = BigDecimal.ZERO;
        Map<LocalDate, BigDecimal> doanhThuMap = new LinkedHashMap<>();
        Map<LocalDate, Long> hoaDonCountMap = new LinkedHashMap<>();

        for (HoaDon hd : hoaDons) {
            BigDecimal amount = hd.getTongTien() != null ? hd.getTongTien() : BigDecimal.ZERO;
            tongDoanhThu = tongDoanhThu.add(amount);
            LocalDate ngayLap = hd.getNgayLap().toLocalDate();
            doanhThuMap.merge(ngayLap, amount, BigDecimal::add);
            hoaDonCountMap.merge(ngayLap, 1L, Long::sum);
        }

        List<DoanhThuNgayItem> doanhThuTheoNgay = new ArrayList<>();
        for (Map.Entry<LocalDate, BigDecimal> entry : doanhThuMap.entrySet()) {
            LocalDate d = entry.getKey();
            doanhThuTheoNgay.add(DoanhThuNgayItem.builder()
                    .ngay(d)
                    .doanhThu(entry.getValue())
                    .soHoaDon(hoaDonCountMap.getOrDefault(d, 0L))
                    .build());
        }

        // 2. Thống kê hội viên mới & đăng ký thành công
        long soHoiVienMoi = nguoiDungRepository.countNewMembersInPeriod(tuThoiDiem, denThoiDiem);
        long tongHoiVienHoatDong = nguoiDungRepository.countActiveMembers();
        long soDangKyThanhCong =
                dangKyHocRepository.countSuccessfulRegistrationsInPeriod(tuThoiDiem, denThoiDiem);

        // 3. Thống kê lấp đầy phòng
        List<PhongTap> allRooms = phongTapRepository.findAll();
        List<BuoiHoc> sessions = buoiHocRepository.findActiveSessionsBetweenDates(tuNgay, denNgay);

        Map<Integer, Long> lopHocSeatCache = new HashMap<>();
        Map<Integer, Long> roomSessionCount = new HashMap<>();
        Map<Integer, Long> roomActualSeats = new HashMap<>();

        for (BuoiHoc b : sessions) {
            Integer phongId = b.getPhongTap().getPhongId();
            roomSessionCount.merge(phongId, 1L, Long::sum);

            long seatsInSession;
            if ("1ON1".equalsIgnoreCase(b.getLoaiLich()) || b.getLopHoc() == null) {
                seatsInSession = datLichRepository.countActiveBookingsByBuoiHocId(b.getBuoiHocId());
            } else {
                Integer lopHocId = b.getLopHoc().getLopHocId();
                seatsInSession = lopHocSeatCache.computeIfAbsent(
                        lopHocId,
                        id -> dangKyHocRepository.countActiveRegistrationsByLopHocId(id, now));
            }
            roomActualSeats.merge(phongId, seatsInSession, Long::sum);
        }

        List<TyLeLapDayPhongItem> lapDayTheoPhong = new ArrayList<>();
        long sumActualAllRooms = 0L;
        long sumMaxCapacityAllRooms = 0L;

        for (PhongTap room : allRooms) {
            Integer phongId = room.getPhongId();
            int sucChua = room.getSucChua() != null ? room.getSucChua() : 0;
            long soBuoi = roomSessionCount.getOrDefault(phongId, 0L);
            long tongChoThucTe = roomActualSeats.getOrDefault(phongId, 0L);
            long tongSucChuaToiDa = soBuoi * sucChua;

            double tyLe = 0.0;
            if (tongSucChuaToiDa > 0) {
                tyLe = Math.min(100.0,
                        Math.round((tongChoThucTe * 10000.0) / tongSucChuaToiDa) / 100.0);
            }

            sumActualAllRooms += tongChoThucTe;
            sumMaxCapacityAllRooms += tongSucChuaToiDa;

            lapDayTheoPhong.add(TyLeLapDayPhongItem.builder()
                    .phongId(phongId)
                    .tenPhong(room.getTenPhong())
                    .sucChua(sucChua)
                    .soBuoiHoc(soBuoi)
                    .tongChoThucTe(tongChoThucTe)
                    .tongSucChuaToiDa(tongSucChuaToiDa)
                    .tyLeLapDayPhanTram(tyLe)
                    .build());
        }

        double tyLeLapDayTrungBinh = 0.0;
        if (sumMaxCapacityAllRooms > 0) {
            tyLeLapDayTrungBinh = Math.min(100.0,
                    Math.round((sumActualAllRooms * 10000.0) / sumMaxCapacityAllRooms) / 100.0);
        }

        return AdminDashboardResponse.builder()
                .tuNgay(tuNgay)
                .denNgay(denNgay)
                .tongDoanhThu(tongDoanhThu)
                .soHoaDon(hoaDons.size())
                .soHoiVienMoi(soHoiVienMoi)
                .tongHoiVienHoatDong(tongHoiVienHoatDong)
                .soDangKyThanhCong(soDangKyThanhCong)
                .tongBuoiHocTrongKy(sessions.size())
                .tyLeLapDayTrungBinhPhanTram(tyLeLapDayTrungBinh)
                .doanhThuTheoNgay(doanhThuTheoNgay)
                .lapDayTheoPhong(lapDayTheoPhong)
                .build();
    }
}