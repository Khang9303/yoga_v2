package com.yoga.management.nguoidung.service;

import com.yoga.management.common.exception.ResourceNotFoundException;
import com.yoga.management.nguoidung.dto.AdminGioLamViecRequest;
import com.yoga.management.nguoidung.dto.AdminGioLamViecResponse;
import com.yoga.management.nguoidung.entity.HuanLuyenVien;
import com.yoga.management.nguoidung.entity.LichRanhHlv;
import com.yoga.management.nguoidung.repository.HuanLuyenVienRepository;
import com.yoga.management.nguoidung.repository.LichRanhHlvRepository;
import java.time.LocalTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class AdminGioLamViecService {

    private final LichRanhHlvRepository lichRanhHlvRepository;
    private final HuanLuyenVienRepository huanLuyenVienRepository;

    @Transactional(readOnly = true)
    public List<AdminGioLamViecResponse> getDanhSachGioLamViec(Integer hlvId) {
        HuanLuyenVien hlv = findHlvOrThrow(hlvId);
        return lichRanhHlvRepository.findAllByHlvIdOrderByThuAndGio(hlvId)
                .stream()
                .map(slot -> toResponse(slot, hlv))
                .toList();
    }

    @Transactional
    public AdminGioLamViecResponse createGioLamViec(
            Integer hlvId, AdminGioLamViecRequest request) {
        HuanLuyenVien hlv = findHlvOrThrow(hlvId);
        validateTimeRangeAndOverlap(
                hlvId,
                request.getThu(),
                request.getGioBatDau(),
                request.getGioKetThuc(),
                null);

        LichRanhHlv slot = LichRanhHlv.builder()
                .huanLuyenVien(hlv)
                .thu(request.getThu())
                .gioBatDau(request.getGioBatDau())
                .gioKetThuc(request.getGioKetThuc())
                .trangThai(request.getTrangThai() != null ? request.getTrangThai() : true)
                .build();

        LichRanhHlv saved = lichRanhHlvRepository.save(slot);
        return toResponse(saved, hlv);
    }

    @Transactional
    public AdminGioLamViecResponse updateGioLamViec(
            Integer hlvId, Integer ranhId, AdminGioLamViecRequest request) {
        HuanLuyenVien hlv = findHlvOrThrow(hlvId);
        LichRanhHlv slot = findSlotOrThrow(hlvId, ranhId);

        validateTimeRangeAndOverlap(
                hlvId,
                request.getThu(),
                request.getGioBatDau(),
                request.getGioKetThuc(),
                ranhId);

        slot.setThu(request.getThu());
        slot.setGioBatDau(request.getGioBatDau());
        slot.setGioKetThuc(request.getGioKetThuc());
        if (request.getTrangThai() != null) {
            slot.setTrangThai(request.getTrangThai());
        }

        LichRanhHlv saved = lichRanhHlvRepository.save(slot);
        return toResponse(saved, hlv);
    }

    @Transactional
    public AdminGioLamViecResponse updateTrangThai(
            Integer hlvId, Integer ranhId, boolean trangThaiMoi) {
        HuanLuyenVien hlv = findHlvOrThrow(hlvId);
        LichRanhHlv slot = findSlotOrThrow(hlvId, ranhId);

        slot.setTrangThai(trangThaiMoi);
        LichRanhHlv saved = lichRanhHlvRepository.save(slot);
        return toResponse(saved, hlv);
    }

    @Transactional
    public void deleteGioLamViec(Integer hlvId, Integer ranhId) {
        findHlvOrThrow(hlvId);
        LichRanhHlv slot = findSlotOrThrow(hlvId, ranhId);
        lichRanhHlvRepository.delete(slot);
    }

    private void validateTimeRangeAndOverlap(
            Integer hlvId,
            Integer thu,
            LocalTime gioBatDau,
            LocalTime gioKetThuc,
            Integer excludeRanhId) {
        if (!gioKetThuc.isAfter(gioBatDau)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Giờ kết thúc phải lớn hơn giờ bắt đầu");
        }

        List<LichRanhHlv> existingSlots = lichRanhHlvRepository.findAllByHlvIdOrderByThuAndGio(hlvId);
        for (LichRanhHlv existing : existingSlots) {
            if (excludeRanhId != null && excludeRanhId.equals(existing.getRanhId())) {
                continue;
            }
            if (!thu.equals(existing.getThu())) {
                continue;
            }
            boolean overlaps = gioBatDau.isBefore(existing.getGioKetThuc())
                    && gioKetThuc.isAfter(existing.getGioBatDau());
            if (overlaps) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Khung giờ " + gioBatDau + " - " + gioKetThuc
                                + " bị chồng với khung giờ "
                                + existing.getGioBatDau() + " - " + existing.getGioKetThuc()
                                + " trên cùng thứ " + thu);
            }
        }
    }

    private HuanLuyenVien findHlvOrThrow(Integer hlvId) {
        return huanLuyenVienRepository.findById(hlvId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy huấn luyện viên với mã HLV: " + hlvId));
    }

    private LichRanhHlv findSlotOrThrow(Integer hlvId, Integer ranhId) {
        return lichRanhHlvRepository.findByIdAndHlvId(ranhId, hlvId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Không tìm thấy khung giờ làm việc #" + ranhId
                                + " của HLV #" + hlvId));
    }

    private AdminGioLamViecResponse toResponse(LichRanhHlv slot, HuanLuyenVien hlv) {
        String tenHlv = (hlv.getNguoiDung() != null)
                ? hlv.getNguoiDung().getHoTen()
                : ("HLV #" + hlv.getHlvId());

        return AdminGioLamViecResponse.builder()
                .ranhId(slot.getRanhId())
                .hlvId(hlv.getHlvId())
                .tenHlv(tenHlv)
                .thu(slot.getThu())
                .gioBatDau(slot.getGioBatDau())
                .gioKetThuc(slot.getGioKetThuc())
                .trangThai(slot.getTrangThai())
                .build();
    }
}