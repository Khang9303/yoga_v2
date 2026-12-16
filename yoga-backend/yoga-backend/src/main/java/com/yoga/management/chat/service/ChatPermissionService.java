package com.yoga.management.chat.service;

import com.yoga.management.chat.repository.TinNhanChatRepository;
import com.yoga.management.nguoidung.entity.NguoiDung;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.ZoneId;

@Service
@RequiredArgsConstructor
public class ChatPermissionService {

    private static final ZoneId APP_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");

    private final TinNhanChatRepository tinNhanChatRepository;

    @Value("${app.chat.window-days:30}")
    private int windowDays;

    public record PermissionResult(boolean allowed, String reason, String context) {
        public static PermissionResult allow(String context) {
            return new PermissionResult(true, null, context);
        }

        public static PermissionResult deny(String reason, String context) {
            return new PermissionResult(false, reason, context);
        }
    }

    public boolean isChatRole(NguoiDung user) {
        String role = roleOf(user);
        return "ROLE_HOC_VIEN".equals(role) || "ROLE_HLV".equals(role) || "ROLE_LE_TAN".equals(role);
    }

    public PermissionResult evaluate(NguoiDung sender, NguoiDung receiver) {
        if (sender == null || receiver == null || sender.getNguoiDungId().equals(receiver.getNguoiDungId())) {
            return PermissionResult.deny("Không thể nhắn tin cho chính mình", null);
        }

        String senderRole = roleOf(sender);
        String receiverRole = roleOf(receiver);

        if ("ROLE_ADMIN".equals(senderRole) || "ROLE_ADMIN".equals(receiverRole)) {
            return PermissionResult.deny("Chức năng chat không áp dụng cho Admin", null);
        }

        if (!Boolean.TRUE.equals(sender.getTrangThai())) {
            return PermissionResult.deny("Tài khoản của bạn đang bị khóa", null);
        }

        if (!Boolean.TRUE.equals(receiver.getTrangThai())) {
            return PermissionResult.deny("Tài khoản người nhận đã ngừng hoạt động", null);
        }

        if ("ROLE_HOC_VIEN".equals(senderRole)) {
            if ("ROLE_LE_TAN".equals(receiverRole)) {
                return PermissionResult.allow("Lễ tân phòng tập");
            }
            if ("ROLE_HLV".equals(receiverRole)) {
                return evaluateStudentTrainer(sender.getNguoiDungId(), receiver.getNguoiDungId());
            }
            return PermissionResult.deny("Học viên chỉ có thể nhắn HLV đủ điều kiện hoặc Lễ tân", null);
        }

        if ("ROLE_HLV".equals(senderRole)) {
            if ("ROLE_LE_TAN".equals(receiverRole)) {
                return PermissionResult.allow("Trao đổi nội bộ với Lễ tân");
            }
            if ("ROLE_HOC_VIEN".equals(receiverRole)) {
                return evaluateStudentTrainer(receiver.getNguoiDungId(), sender.getNguoiDungId());
            }
            return PermissionResult.deny("HLV chỉ có thể nhắn Học viên đủ điều kiện hoặc Lễ tân", null);
        }

        if ("ROLE_LE_TAN".equals(senderRole)) {
            if ("ROLE_HOC_VIEN".equals(receiverRole) || "ROLE_HLV".equals(receiverRole)) {
                return PermissionResult.allow("ROLE_HLV".equals(receiverRole) ? "Huấn luyện viên" : "Học viên");
            }
            return PermissionResult.deny("Lễ tân chỉ nhắn được Học viên hoặc HLV", null);
        }

        return PermissionResult.deny("Không đủ quyền nhắn tin", null);
    }

    private PermissionResult evaluateStudentTrainer(Integer studentUserId, Integer trainerUserId) {
        String latestSession = tinNhanChatRepository
                .findLatestEligibleSessionTitle(studentUserId, trainerUserId)
                .orElse(null);

        if (latestSession == null) {
            return PermissionResult.deny(
                    "Cần có lịch đã đặt, gói đã thanh toán và buổi học chưa hủy với HLV này để nhắn tin",
                    null);
        }

        LocalDate minSessionDate = LocalDate.now(APP_ZONE).minusDays(windowDays);
        boolean withinWindow = tinNhanChatRepository
                .existsEligibleStudentTrainerRelation(studentUserId, trainerUserId, minSessionDate) == 1;

        if (!withinWindow) {
            return PermissionResult.deny(
                    "Đã quá thời hạn " + windowDays + " ngày kể từ buổi học gần nhất",
                    latestSession);
        }

        return PermissionResult.allow(latestSession);
    }

    public String roleOf(NguoiDung user) {
        return user != null && user.getVaiTro() != null ? user.getVaiTro().getTenVaiTro() : "";
    }
}
