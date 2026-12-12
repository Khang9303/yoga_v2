package com.yoga.management.letan.service;

import com.yoga.management.common.exception.ResourceNotFoundException;
import com.yoga.management.dangky.dto.DangKyLopRequest;
import com.yoga.management.dangky.dto.DangKyLopResponse;
import com.yoga.management.dangky.entity.DatLich;
import com.yoga.management.dangky.repository.DatLichRepository;
import com.yoga.management.dangky.service.HocVienDangKyService;
import com.yoga.management.hocvien.dto.DatLich1On1Request;
import com.yoga.management.hocvien.dto.DatLich1On1Response;
import com.yoga.management.hocvien.service.DatLich1On1Service;
import com.yoga.management.letan.dto.LeTanDangKyLopRequest;
import com.yoga.management.letan.dto.LeTanDatLich1On1Request;
import com.yoga.management.nguoidung.entity.NguoiDung;
import com.yoga.management.nguoidung.repository.NguoiDungRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class LeTanDatLichService {

    private final NguoiDungRepository nguoiDungRepository;
    private final DatLichRepository datLichRepository;
    private final HocVienDangKyService hocVienDangKyService;
    private final DatLich1On1Service datLich1On1Service;

    @Transactional
    public DangKyLopResponse dangKyLopTaiQuay(LeTanDangKyLopRequest req) {
        NguoiDung leTan = getCurrentNguoiDung();
        NguoiDung hocVien = getActiveHocVien(req.getHocVienId());

        DangKyLopRequest innerReq = new DangKyLopRequest();
        innerReq.setLopHocId(req.getLopHocId());

        Authentication originalAuth = SecurityContextHolder.getContext().getAuthentication();
        try {
            setStudentAuthentication(hocVien);
            return hocVienDangKyService.dangKyLopNhom(innerReq);
        } finally {
            SecurityContextHolder.getContext().setAuthentication(originalAuth);
        }
    }

    @Transactional
    public DatLich1On1Response datLich1On1TaiQuay(LeTanDatLich1On1Request req) {
        NguoiDung leTan = getCurrentNguoiDung();
        NguoiDung hocVien = getActiveHocVien(req.getHocVienId());

        DatLich1On1Request innerReq = new DatLich1On1Request();
        innerReq.setHlvId(req.getHlvId());
        innerReq.setNgay(req.getNgay());
        innerReq.setGioBatDau(req.getGioBatDau());
        innerReq.setDoDaiPhut(req.getDoDaiPhut());
        innerReq.setDangKyId(req.getDangKyId());
        innerReq.setKhoaHocId(req.getKhoaHocId());

        Authentication originalAuth = SecurityContextHolder.getContext().getAuthentication();
        DatLich1On1Response response;
        try {
            setStudentAuthentication(hocVien);
            response = datLich1On1Service.datLich1On1(innerReq);
        } finally {
            SecurityContextHolder.getContext().setAuthentication(originalAuth);
        }

        if (response.getDatLichId() != null) {
            DatLich dl = datLichRepository.findById(response.getDatLichId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Không tìm thấy bản ghi đặt lịch #" + response.getDatLichId()));
            dl.setDatBoi(leTan);
            datLichRepository.save(dl);
        }

        response.setThongDiep("Lễ tân đặt lịch 1-on-1 hộ học viên thành công");
        return response;
    }

    private NguoiDung getActiveHocVien(Integer hocVienId) {
        NguoiDung hv = nguoiDungRepository.findById(hocVienId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy học viên #" + hocVienId));
        if (!Boolean.TRUE.equals(hv.getTrangThai())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Tài khoản học viên đang bị khóa");
        }
        if (hv.getVaiTro() == null || !"ROLE_HOC_VIEN".equalsIgnoreCase(hv.getVaiTro().getTenVaiTro())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Người dùng được chọn không phải học viên");
        }
        return hv;
    }

    private void setStudentAuthentication(NguoiDung hocVien) {
        UsernamePasswordAuthenticationToken studentAuth =
                new UsernamePasswordAuthenticationToken(
                        hocVien.getEmail(),
                        null,
                        List.of(new SimpleGrantedAuthority("ROLE_HOC_VIEN")));
        SecurityContextHolder.getContext().setAuthentication(studentAuth);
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