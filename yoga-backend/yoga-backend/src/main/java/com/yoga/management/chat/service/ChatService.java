package com.yoga.management.chat.service;

import com.yoga.management.chat.dto.ChatContactResponse;
import com.yoga.management.chat.dto.ChatMessageResponse;
import com.yoga.management.chat.dto.SendChatMessageRequest;
import com.yoga.management.chat.entity.TinNhanChat;
import com.yoga.management.chat.repository.TinNhanChatRepository;
import com.yoga.management.common.exception.BusinessConflictException;
import com.yoga.management.common.exception.ResourceNotFoundException;
import com.yoga.management.nguoidung.entity.NguoiDung;
import com.yoga.management.nguoidung.repository.NguoiDungRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ChatService {

    private final TinNhanChatRepository tinNhanChatRepository;
    private final NguoiDungRepository nguoiDungRepository;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional(readOnly = true)
    public List<ChatContactResponse> getContacts(String currentEmail) {
        NguoiDung currentUser = getActiveUserByEmail(currentEmail);

        return nguoiDungRepository.findAll().stream()
                .filter(u -> Boolean.TRUE.equals(u.getTrangThai())
                        && !u.getNguoiDungId().equals(currentUser.getNguoiDungId()))
                .map(other -> {
                    List<TinNhanChat> conv = tinNhanChatRepository.findConversation(
                            currentUser.getNguoiDungId(), other.getNguoiDungId());
                    TinNhanChat lastMsg = conv.isEmpty() ? null : conv.get(conv.size() - 1);
                    long unread = tinNhanChatRepository.countUnreadFromSender(
                            other.getNguoiDungId(), currentUser.getNguoiDungId());
                    String roleName = other.getVaiTro() != null ? other.getVaiTro().getTenVaiTro() : "";

                    return ChatContactResponse.builder()
                            .nguoiDungId(other.getNguoiDungId())
                            .hoTen(other.getHoTen())
                            .vaiTro(roleName)
                            .lastMessage(lastMsg != null ? lastMsg.getNoiDung() : null)
                            .lastMessageTime(lastMsg != null ? lastMsg.getThoiGianGui() : null)
                            .unreadCount(unread)
                            .build();
                })
                .sorted(Comparator.comparing(
                        ChatContactResponse::getLastMessageTime,
                        Comparator.nullsLast(Comparator.reverseOrder())
                ).thenComparing(ChatContactResponse::getHoTen))
                .toList();
    }

    @Transactional
    public List<ChatMessageResponse> getMessagesAndMarkRead(String currentEmail, Integer otherUserId) {
        NguoiDung currentUser = getActiveUserByEmail(currentEmail);
        NguoiDung otherUser = getActiveUserById(otherUserId);

        tinNhanChatRepository.markAsRead(otherUser.getNguoiDungId(), currentUser.getNguoiDungId());

        return tinNhanChatRepository.findConversation(
                        currentUser.getNguoiDungId(), otherUser.getNguoiDungId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public ChatMessageResponse sendMessage(String senderEmail, SendChatMessageRequest req) {
        NguoiDung sender = getActiveUserByEmail(senderEmail);
        NguoiDung receiver = getActiveUserById(req.getNguoiNhanId());

        if (sender.getNguoiDungId().equals(receiver.getNguoiDungId())) {
            throw new BusinessConflictException("Không thể gửi tin nhắn cho chính mình");
        }

        TinNhanChat saved = tinNhanChatRepository.save(TinNhanChat.builder()
                .nguoiGui(sender)
                .nguoiNhan(receiver)
                .noiDung(req.getNoiDung().trim())
                .daDoc(false)
                .build());

        ChatMessageResponse response = toResponse(saved);

        // Đẩy tin nhắn tới topic riêng của người gửi và người nhận
        messagingTemplate.convertAndSend("/topic/chat." + receiver.getNguoiDungId(), response);
        messagingTemplate.convertAndSend("/topic/chat." + sender.getNguoiDungId(), response);

        return response;
    }

    private NguoiDung getActiveUserByEmail(String email) {
        NguoiDung user = nguoiDungRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng"));
        if (!Boolean.TRUE.equals(user.getTrangThai())) {
            throw new BusinessConflictException("Tài khoản đang bị khóa");
        }
        return user;
    }

    private NguoiDung getActiveUserById(Integer userId) {
        NguoiDung user = nguoiDungRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người nhận"));
        if (!Boolean.TRUE.equals(user.getTrangThai())) {
            throw new BusinessConflictException("Tài khoản người nhận không hoạt động");
        }
        return user;
    }

    private ChatMessageResponse toResponse(TinNhanChat entity) {
        return ChatMessageResponse.builder()
                .tinNhanId(entity.getTinNhanId())
                .nguoiGuiId(entity.getNguoiGui().getNguoiDungId())
                .tenNguoiGui(entity.getNguoiGui().getHoTen())
                .nguoiNhanId(entity.getNguoiNhan().getNguoiDungId())
                .tenNguoiNhan(entity.getNguoiNhan().getHoTen())
                .noiDung(entity.getNoiDung())
                .thoiGianGui(entity.getThoiGianGui())
                .daDoc(entity.getDaDoc())
                .build();
    }
}