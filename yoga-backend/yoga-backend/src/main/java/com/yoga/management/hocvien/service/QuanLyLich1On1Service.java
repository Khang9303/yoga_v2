package com.yoga.management.hocvien.service;

import com.yoga.management.common.exception.ResourceNotFoundException;
import com.yoga.management.dangky.entity.DatLich;
import com.yoga.management.dangky.repository.DatLichRepository;
import com.yoga.management.hocvien.dto.DatLich1On1Request;
import com.yoga.management.hocvien.dto.DatLich1On1Response;
import com.yoga.management.hocvien.dto.DoiLich1On1Request;
import com.yoga.management.lophoc.entity.BuoiHoc;
import com.yoga.management.nguoidung.entity.NguoiDung;
import com.yoga.management.nguoidung.repository.NguoiDungRepository;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class QuanLyLich1On1Service {

    private static final ZoneId ZONE_VN = ZoneId.of("Asia/Ho_Chi_Minh");

    private final DatLichRepository datLichRepository;
    private final NguoiDungRepository nguoiDungRepository;
    private final DatLich1On1Service datLich1On1Service;

    @Transactional
    public DatLich1On1Response huyLich1On1(Integer datLichId) {
        NguoiDung hocVien = getCurrentNguoiDung();
        DatLich dl = validateAndCancelInternal(datLichId, hocVien);
        BuoiHoc bh = dl.getBuoiHoc();

        String tenHlv = (bh.getHuanLuyenVien() != null && bh.getHuanLuyenVien().getNguoiDung() != null)
                ? bh.getHuanLuyenVien().getNguoiDung().getHoTen()
                : "—";
        String tenPhong = bh.getPhongTap() != null ? bh.getPhongTap().getTenPhong() : "—";

        return DatLich1On1Response.builder()
                .datLichId(dl.getDatLichId())
                .buoiHocId(bh.getBuoiHocId())
                .dangKyId(dl.getDangKyHoc() != null ? dl.getDangKyHoc().getDangKyId() : null)
                .hlvId(bh.getHuanLuyenVien() != null ? bh.getHuanLuyenVien().getHlvId() : null)
                .tenHlv(tenHlv)
                .phongId(bh.getPhongTap() != null ? bh.getPhongTap().getPhongId() : null)
                .tenPhong(tenPhong)
                .ngayHoc(bh.getNgayHoc())
                .gioBatDau(bh.getGioBatDau())
                .gioKetThuc(bh.getGioKetThuc())
                .trangThaiDatLich(dl.getTrangThai())
                .trangThaiDangKy(dl.getDangKyHoc() != null ? dl.getDangKyHoc().getTrangThaiDangKy() : null)
                .thongDiep("Đã hủy lịch tập 1-on-1 thành công")
                .build();
    }

    @Transactional
    public DatLich1On1Response doiLich1On1(Integer datLichId, DoiLich1On1Request req) {
        NguoiDung hocVien = getCurrentNguoiDung();
        DatLich oldDl = validateAndCancelInternal(datLichId, hocVien);
        Integer dangKyId = oldDl.getDangKyHoc() != null ? oldDl.getDangKyHoc().getDangKyId() : null;

        DatLich1On1Request createReq = new DatLich1On1Request();
        createReq.setHlvId(req.getHlvId());
        createReq.setNgay(req.getNgay());
        createReq.setGioBatDau(req.getGioBatDau());
        createReq.setDoDaiPhut(req.getDoDaiPhut());
        createReq.setDangKyId(dangKyId);

        DatLich1On1Response newBooking = datLich1On1Service.datLich1On1(createReq);
        newBooking.setThongDiep("Đã đổi lịch tập 1-on-1 sang khung giờ mới thành công");
        return newBooking;
    }

    private DatLich validateAndCancelInternal(Integer datLichId, NguoiDung hocVien) {
        DatLich dl = datLichRepository.findDetailById(datLichId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy lịch đặt #" + datLichId));

        if (!dl.getHocVien().getNguoiDungId().equals(hocVien.getNguoiDungId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Lịch đặt không thuộc tài khoản của bạn");
        }

        if ("DA_HUY".equals(dl.getTrangThai())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Lịch đặt này đã được hủy trước đó");
        }

        BuoiHoc bh = dl.getBuoiHoc();
        if (!"1ON1".equalsIgnoreCase(bh.getLoaiLich())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chỉ hỗ trợ hủy/đổi trực tiếp cho ca 1-on-1");
        }

        if ("HOAN_THANH".equals(bh.getTrangThai()) || "DANG_HOAT_DONG".equals(bh.getTrangThai()) || "HUY".equals(bh.getTrangThai())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Không thể hủy/đổi buổi học ở trạng thái " + bh.getTrangThai());
        }

        LocalDate today = LocalDate.now(ZONE_VN);
        LocalTime nowTime = LocalTime.now(ZONE_VN);
        LocalDateTime sessionStart = LocalDateTime.of(bh.getNgayHoc(), bh.getGioBatDau());
        LocalDateTime currentDt = LocalDateTime.of(today, nowTime);
        if (!sessionStart.isAfter(currentDt)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Không thể hủy hoặc đổi lịch buổi học đã bắt đầu hoặc đã qua");
        }

        dl.setTrangThai("DA_HUY");
        bh.setTrangThai("HUY");
        datLichRepository.save(dl);
        return dl;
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