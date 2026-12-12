package com.yoga.management.hocvien.service;

import com.yoga.management.common.exception.ResourceNotFoundException;
import com.yoga.management.dangky.entity.DangKyHoc;
import com.yoga.management.dangky.entity.DatLich;
import com.yoga.management.dangky.entity.ThanhToan;
import com.yoga.management.dangky.repository.DangKyHocRepository;
import com.yoga.management.dangky.repository.DatLichRepository;
import com.yoga.management.dangky.repository.ThanhToanRepository;
import com.yoga.management.danhmuc.entity.KhoaHoc;
import com.yoga.management.danhmuc.entity.PhongTap;
import com.yoga.management.danhmuc.repository.PhongTapRepository;
import com.yoga.management.hocvien.dto.DatLich1On1Request;
import com.yoga.management.hocvien.dto.DatLich1On1Response;
import com.yoga.management.hocvien.dto.KhungGioRanhResponse;
import com.yoga.management.lophoc.entity.BuoiHoc;
import com.yoga.management.nguoidung.entity.HuanLuyenVien;
import com.yoga.management.nguoidung.entity.NguoiDung;
import com.yoga.management.nguoidung.repository.HuanLuyenVienRepository;
import com.yoga.management.nguoidung.repository.NguoiDungRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Comparator;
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
public class DatLich1On1Service {

    private static final ZoneId ZONE_VN = ZoneId.of("Asia/Ho_Chi_Minh");

    @PersistenceContext
    private EntityManager entityManager;

    private final HuanLuyenVienRepository huanLuyenVienRepository;
    private final PhongTapRepository phongTapRepository;
    private final DangKyHocRepository dangKyHocRepository;
    private final DatLichRepository datLichRepository;
    private final ThanhToanRepository thanhToanRepository;
    private final NguoiDungRepository nguoiDungRepository;

    @Transactional(readOnly = true)
    public List<KhungGioRanhResponse> getKhungGioRanh(Integer hlvId, LocalDate ngay, Integer doDaiPhut) {
        int duration = (doDaiPhut == null || doDaiPhut <= 0) ? 60 : doDaiPhut;
        HuanLuyenVien hlv = huanLuyenVienRepository.findActivePublicById(hlvId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy huấn luyện viên #" + hlvId));

        int thuSql = mapDayOfWeekToSqlThu(ngay.getDayOfWeek());

        @SuppressWarnings("unchecked")
        List<Object[]> workSlots = entityManager.createNativeQuery("""
                SELECT GioBatDau, GioKetThuc
                FROM LichRanhHLV
                WHERE HLVID = :hlvId AND Thu = :thu
                ORDER BY GioBatDau ASC
                """)
                .setParameter("hlvId", hlv.getHlvId())
                .setParameter("thu", thuSql)
                .getResultList();

        if (workSlots.isEmpty()) {
            return List.of();
        }

        @SuppressWarnings("unchecked")
        List<Object[]> busySessions = entityManager.createNativeQuery("""
                SELECT GioBatDau, GioKetThuc
                FROM BuoiHoc
                WHERE HLVID = :hlvId AND NgayHoc = :ngay AND TrangThai <> N'HUY'
                """)
                .setParameter("hlvId", hlv.getHlvId())
                .setParameter("ngay", java.sql.Date.valueOf(ngay))
                .getResultList();

        LocalDate today = LocalDate.now(ZONE_VN);
        LocalTime nowTime = LocalTime.now(ZONE_VN);

        List<KhungGioRanhResponse> available = new ArrayList<>();
        for (Object[] ws : workSlots) {
            LocalTime workStart = toLocalTime(ws[0]);
            LocalTime workEnd = toLocalTime(ws[1]);
            if (workStart == null || workEnd == null) {
                continue;
            }

            LocalTime cursor = workStart;
            while (!cursor.plusMinutes(duration).isAfter(workEnd)) {
                LocalTime slotStart = cursor;
                LocalTime slotEnd = cursor.plusMinutes(duration);

                boolean isPastToday = ngay.isEqual(today) && !slotStart.isAfter(nowTime);
                boolean overlapsBusy = false;
                for (Object[] bs : busySessions) {
                    LocalTime bStart = toLocalTime(bs[0]);
                    LocalTime bEnd = toLocalTime(bs[1]);
                    if (bStart != null && bEnd != null
                            && slotStart.isBefore(bEnd) && slotEnd.isAfter(bStart)) {
                        overlapsBusy = true;
                        break;
                    }
                }

                if (!isPastToday && !overlapsBusy) {
                    available.add(KhungGioRanhResponse.builder()
                            .gioBatDau(slotStart)
                            .gioKetThuc(slotEnd)
                            .doDaiPhut(duration)
                            .build());
                }
                cursor = cursor.plusMinutes(60);
            }
        }
        return available;
    }

    @Transactional
    public DatLich1On1Response datLich1On1(DatLich1On1Request req) {
        NguoiDung hocVien = getCurrentNguoiDung();
        int duration = (req.getDoDaiPhut() == null || req.getDoDaiPhut() <= 0) ? 60 : req.getDoDaiPhut();
        LocalTime start = req.getGioBatDau();
        LocalTime end = start.plusMinutes(duration);

        if (!end.isAfter(start)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Khung giờ không hợp lệ");
        }

        // 1. Khóa dòng HLV bằng PESSIMISTIC_WRITE chống đặt trùng đồng thời
        HuanLuyenVien hlv = huanLuyenVienRepository.findByIdForUpdate(req.getHlvId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy huấn luyện viên #" + req.getHlvId()));

        LocalDate today = LocalDate.now(ZONE_VN);
        LocalTime nowTime = LocalTime.now(ZONE_VN);
        if (req.getNgay().isBefore(today) || (req.getNgay().isEqual(today) && !start.isAfter(nowTime))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Không thể đặt khung giờ đã qua");
        }

        // 2. Kiểm tra giờ làm việc định kỳ và xung đột buổi học của HLV
        int thuSql = mapDayOfWeekToSqlThu(req.getNgay().getDayOfWeek());
        @SuppressWarnings("unchecked")
        List<Object[]> workSlots = entityManager.createNativeQuery("""
                SELECT GioBatDau, GioKetThuc
                FROM LichRanhHLV
                WHERE HLVID = :hlvId AND Thu = :thu
                """)
                .setParameter("hlvId", hlv.getHlvId())
                .setParameter("thu", thuSql)
                .getResultList();

        boolean withinWorkHours = false;
        for (Object[] ws : workSlots) {
            LocalTime wStart = toLocalTime(ws[0]);
            LocalTime wEnd = toLocalTime(ws[1]);
            if (wStart != null && wEnd != null && !start.isBefore(wStart) && !end.isAfter(wEnd)) {
                withinWorkHours = true;
                break;
            }
        }
        if (!withinWorkHours) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Khung giờ nằm ngoài lịch làm việc của HLV");
        }

        @SuppressWarnings("unchecked")
        List<Object[]> hlvBusy = entityManager.createNativeQuery("""
                SELECT GioBatDau, GioKetThuc
                FROM BuoiHoc
                WHERE HLVID = :hlvId AND NgayHoc = :ngay AND TrangThai <> N'HUY'
                """)
                .setParameter("hlvId", hlv.getHlvId())
                .setParameter("ngay", java.sql.Date.valueOf(req.getNgay()))
                .getResultList();

        for (Object[] bs : hlvBusy) {
            LocalTime bStart = toLocalTime(bs[0]);
            LocalTime bEnd = toLocalTime(bs[1]);
            if (bStart != null && bEnd != null && start.isBefore(bEnd) && end.isAfter(bStart)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Khung giờ này HLV vừa có lịch đặt");
            }
        }

        // Kiểm tra học viên không bị trùng lịch cá nhân
        boolean studentOverlap = datLichRepository.existsOverlappingBookingForHocVien(
                hocVien.getNguoiDungId(), req.getNgay(), start, end);
        if (studentOverlap) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Bạn đã có buổi tập khác trùng khung giờ này");
        }

        // 3. Chọn phòng sẵn sàng (TrangThai = 1), đủ sức chứa (>= 1), không chồng lấn, ưu tiên sức chứa nhỏ nhất
        List<PhongTap> activeRooms = phongTapRepository.findByTrangThaiTrueOrderByPhongIdAsc()
                .stream()
                .filter(p -> p.getSucChua() != null && p.getSucChua() >= 1)
                .sorted(Comparator.comparingInt(PhongTap::getSucChua).thenComparingInt(PhongTap::getPhongId))
                .toList();

        PhongTap chosenRoom = null;
        for (PhongTap room : activeRooms) {
            @SuppressWarnings("unchecked")
            List<Object[]> roomBusy = entityManager.createNativeQuery("""
                    SELECT GioBatDau, GioKetThuc
                    FROM BuoiHoc
                    WHERE PhongID = :phongId AND NgayHoc = :ngay AND TrangThai <> N'HUY'
                    """)
                    .setParameter("phongId", room.getPhongId())
                    .setParameter("ngay", java.sql.Date.valueOf(req.getNgay()))
                    .getResultList();

            boolean conflict = false;
            for (Object[] rb : roomBusy) {
                LocalTime rStart = toLocalTime(rb[0]);
                LocalTime rEnd = toLocalTime(rb[1]);
                if (rStart != null && rEnd != null && start.isBefore(rEnd) && end.isAfter(rStart)) {
                    conflict = true;
                    break;
                }
            }
            if (!conflict) {
                chosenRoom = room;
                break;
            }
        }

        if (chosenRoom == null) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Không còn phòng trống phù hợp cho khung giờ này");
        }

        // 4. Xử lý gói tập: dùng gói 1-on-1 hiện có còn hiệu lực hoặc tạo đăng ký gói 1-on-1 mới (giữ chỗ 15 phút)
        LocalDateTime now = LocalDateTime.now(ZONE_VN);
        DangKyHoc dangKy;
        BigDecimal soTien = BigDecimal.ZERO;
        boolean isNewPendingPayment = false;

        if (req.getDangKyId() != null) {
            dangKy = dangKyHocRepository.findById(req.getDangKyId())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy gói đăng ký #" + req.getDangKyId()));
            if (!dangKy.getHocVien().getNguoiDungId().equals(hocVien.getNguoiDungId())) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Gói đăng ký không thuộc tài khoản của bạn");
            }
            if (!"THANH_CONG".equals(dangKy.getTrangThaiDangKy())
                    || !"DA_THANH_TOAN".equals(dangKy.getTrangThaiThanhToan())) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Gói đăng ký chưa được kích hoạt");
            }
            if (dangKy.getNgayHetHan() != null && dangKy.getNgayHetHan().isBefore(today)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Gói đăng ký đã hết hạn sử dụng");
            }
            long reservedCount = datLichRepository.countActiveUnfinishedBookingsByDangKyId(dangKy.getDangKyId());
            int daDung = dangKy.getSoBuoiDaDung() != null ? dangKy.getSoBuoiDaDung() : 0;
            int toiDa = dangKy.getSoBuoiToiDa() != null ? dangKy.getSoBuoiToiDa() : 0;
            if (daDung + reservedCount >= toiDa) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Gói tập đã hết buổi khả dụng");
            }
        } else {
            if (req.getKhoaHocId() == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng chọn gói 1-on-1 hoặc khóa học 1-on-1");
            }
            KhoaHoc khoaHoc = entityManager.find(KhoaHoc.class, req.getKhoaHocId());
            if (khoaHoc == null || !"1ON1".equalsIgnoreCase(khoaHoc.getLoaiKhoaHoc())) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Khóa học không phải loại 1-on-1");
            }
            soTien = khoaHoc.getGiaTien() != null ? khoaHoc.getGiaTien() : BigDecimal.ZERO;
            dangKy = DangKyHoc.builder()
                    .hocVien(hocVien)
                    .khoaHoc(khoaHoc)
                    .lopHoc(null)
                    .soBuoiToiDa(khoaHoc.getTongSoBuoi())
                    .soBuoiDaDung(0)
                    .ngayDangKy(now)
                    .hanGiuCho(now.plusMinutes(15))
                    .trangThaiThanhToan("CHUA_THANH_TOAN")
                    .trangThaiDangKy("CHO_THANH_TOAN")
                    .build();
            dangKy = dangKyHocRepository.save(dangKy);
            isNewPendingPayment = true;
        }

        if (isNewPendingPayment) {
            ThanhToan thanhToan = ThanhToan.builder()
                    .dangKyHoc(dangKy)
                    .nguoiThanhToan(hocVien)
                    .soTien(soTien)
                    .phuongThucThanhToan("CHUYEN_KHOAN")
                    .trangThai("CHO_XAC_NHAN")
                    .ngayThanhToan(now)
                    .build();
            thanhToanRepository.save(thanhToan);
        }

        // 5. Tạo BuoiHoc (1ON1, LopHocID = NULL, SAP_TOI) và DatLich (DA_DAT)
        String tenHlv = hlv.getNguoiDung() != null ? hlv.getNguoiDung().getHoTen() : ("HLV #" + hlv.getHlvId());
        BuoiHoc buoiHoc = BuoiHoc.builder()
                .lopHoc(null)
                .huanLuyenVien(hlv)
                .phongTap(chosenRoom)
                .tenBuoiHoc("Yoga 1-on-1 - " + tenHlv)
                .ngayHoc(req.getNgay())
                .gioBatDau(start)
                .gioKetThuc(end)
                .loaiLich("1ON1")
                .trangThai("SAP_TOI")
                .build();
        entityManager.persist(buoiHoc);
        entityManager.flush();

        DatLich datLich = DatLich.builder()
                .buoiHoc(buoiHoc)
                .hocVien(hocVien)
                .dangKyHoc(dangKy)
                .trangThai("DA_DAT")
                .ngayDat(now)
                .datBoi(hocVien)
                .build();

        try {
            datLich = datLichRepository.saveAndFlush(datLich);
        } catch (DataIntegrityViolationException ex) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Khung giờ vừa được đặt, vui lòng chọn khung khác");
        }

        return DatLich1On1Response.builder()
                .datLichId(datLich.getDatLichId())
                .buoiHocId(buoiHoc.getBuoiHocId())
                .dangKyId(dangKy.getDangKyId())
                .hlvId(hlv.getHlvId())
                .tenHlv(tenHlv)
                .phongId(chosenRoom.getPhongId())
                .tenPhong(chosenRoom.getTenPhong())
                .ngayHoc(buoiHoc.getNgayHoc())
                .gioBatDau(buoiHoc.getGioBatDau())
                .gioKetThuc(buoiHoc.getGioKetThuc())
                .trangThaiDatLich(datLich.getTrangThai())
                .trangThaiDangKy(dangKy.getTrangThaiDangKy())
                .hanGiuCho(dangKy.getHanGiuCho())
                .soTienCanThanhToan(soTien)
                .thongDiep("CHO_THANH_TOAN".equals(dangKy.getTrangThaiDangKy())
                        ? "Đã giữ chỗ 15 phút, vui lòng thanh toán để hoàn tất"
                        : "Đặt lịch 1-on-1 thành công")
                .build();
    }

    private int mapDayOfWeekToSqlThu(DayOfWeek dow) {
        return switch (dow) {
            case MONDAY -> 2;
            case TUESDAY -> 3;
            case WEDNESDAY -> 4;
            case THURSDAY -> 5;
            case FRIDAY -> 6;
            case SATURDAY -> 7;
            case SUNDAY -> 8;
        };
    }

    private LocalTime toLocalTime(Object raw) {
        if (raw == null) {
            return null;
        }
        if (raw instanceof LocalTime lt) {
            return lt;
        }
        if (raw instanceof java.sql.Time t) {
            return t.toLocalTime();
        }
        return LocalTime.parse(raw.toString().substring(0, 5));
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