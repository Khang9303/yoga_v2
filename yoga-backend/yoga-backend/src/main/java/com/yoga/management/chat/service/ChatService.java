package com.yoga.management.chat.service;

import com.yoga.management.chat.dto.ChatContactResponse;
import com.yoga.management.chat.dto.ChatMessageResponse;
import com.yoga.management.chat.dto.SendChatMessageRequest;
import com.yoga.management.chat.entity.TinNhanChat;
import com.yoga.management.chat.repository.TinNhanChatRepository;
import com.yoga.management.common.exception.ResourceNotFoundException;
import com.yoga.management.nguoidung.entity.NguoiDung;
import com.yoga.management.nguoidung.repository.NguoiDungRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
public class ChatService {

    private final TinNhanChatRepository tinNhanChatRepository;
    private final NguoiDungRepository nguoiDungRepository;
    private final ChatPermissionService permissionService;
    private final SimpMessagingTemplate messagingTemplate;

    @Transactional(readOnly = true)
    public List<ChatContactResponse> getContacts(String currentEmail, String keyword) {
        NguoiDung currentUser = requireChatUserByEmail(currentEmail);
        String kw = keyword == null ? "" : keyword.trim().toLowerCase(Locale.ROOT);

        return nguoiDungRepository.findAll().stream()
                .filter(other -> !other.getNguoiDungId().equals(currentUser.getNguoiDungId()))
                .filter(other -> permissionService.isChatRole(other))
                .map(other -> buildContactItem(currentUser, other))
                .filter(item -> {
                    boolean matchesKeyword = kw.isEmpty()
                            || (item.getHoTen() != null && item.getHoTen().toLowerCase(Locale.ROOT).contains(kw));
                    boolean hasHistory = item.getLastMessageTime() != null;
                    // Trả cả người đang được phép nhắn hoặc đã có lịch sử hội thoại (chế độ chỉ xem)
                    return matchesKeyword && (item.isCoTheGui() || hasHistory);
                })
                .sorted(Comparator.comparing(
                        ChatContactResponse::getLastMessageTime,
                        Comparator.nullsLast(Comparator.reverseOrder())
                ).thenComparing(ChatContactResponse::getHoTen))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ChatContactResponse> getConversations(String currentEmail) {
        NguoiDung currentUser = requireChatUserByEmail(currentEmail);
        List<Integer> partnerIds = tinNhanChatRepository.findPartnerIds(currentUser.getNguoiDungId());

        return partnerIds.stream()
                .map(nguoiDungRepository::findById)
                .flatMap(Optional::stream)
                .filter(other -> !other.getNguoiDungId().equals(currentUser.getNguoiDungId()))
                .filter(other -> permissionService.isChatRole(other))
                .map(other -> buildContactItem(currentUser, other))
                .sorted(Comparator.comparing(
                        ChatContactResponse::getLastMessageTime,
                        Comparator.nullsLast(Comparator.reverseOrder())
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public Page<ChatMessageResponse> getMessages(String currentEmail, Integer otherUserId, int page, int size) {
        NguoiDung currentUser = requireChatUserByEmail(currentEmail);
        NguoiDung otherUser = nguoiDungRepository.findById(otherUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng"));

        List<TinNhanChat> all = tinNhanChatRepository.findFullConversation(
                currentUser.getNguoiDungId(), otherUser.getNguoiDungId());
        ChatPermissionService.PermissionResult perm = permissionService.evaluate(currentUser, otherUser);
        if (all.isEmpty() && !perm.allowed()) {
            throw new AccessDeniedException(perm.reason());
        }

        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100));
        return tinNhanChatRepository
                .findConversationPage(currentUser.getNguoiDungId(), otherUser.getNguoiDungId(), pageable)
                .map(msg -> toResponse(msg, null));
    }

    @Transactional
    public int markAsRead(String currentEmail, Integer otherUserId) {
        NguoiDung currentUser = requireChatUserByEmail(currentEmail);
        NguoiDung otherUser = nguoiDungRepository.findById(otherUserId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng"));
        return tinNhanChatRepository.markAsRead(otherUser.getNguoiDungId(), currentUser.getNguoiDungId());
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(String currentEmail) {
        NguoiDung currentUser = requireChatUserByEmail(currentEmail);
        return tinNhanChatRepository.countTotalUnreadForUser(currentUser.getNguoiDungId());
    }

    @Transactional
    public ChatMessageResponse sendMessage(String senderEmail, SendChatMessageRequest req) {
        NguoiDung sender = requireChatUserByEmail(senderEmail);
        NguoiDung receiver = nguoiDungRepository.findById(req.getNguoiNhanId())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người nhận"));

        ChatPermissionService.PermissionResult perm = permissionService.evaluate(sender, receiver);
        if (!perm.allowed()) {
            throw new AccessDeniedException(perm.reason());
        }

        TinNhanChat saved = tinNhanChatRepository.save(TinNhanChat.builder()
                .nguoiGui(sender)
                .nguoiNhan(receiver)
                .noiDung(req.getNoiDung().trim())
                .daDoc(false)
                .build());

        ChatMessageResponse response = toResponse(saved, req.getClientId());

        // Đẩy tới hàng đợi riêng của người nhận và người gửi qua STOMP
        messagingTemplate.convertAndSendToUser(
                receiver.getEmail().toLowerCase(Locale.ROOT),
                "/queue/tin-nhan",
                response);
        messagingTemplate.convertAndSendToUser(
                sender.getEmail().toLowerCase(Locale.ROOT),
                "/queue/tin-nhan",
                response);

        return response;
    }

    private ChatContactResponse buildContactItem(NguoiDung currentUser, NguoiDung other) {
        List<TinNhanChat> conv = tinNhanChatRepository.findFullConversation(
                currentUser.getNguoiDungId(), other.getNguoiDungId());
        TinNhanChat lastMsg = conv.isEmpty() ? null : conv.get(conv.size() - 1);
        long unread = tinNhanChatRepository.countUnreadFromSender(
                other.getNguoiDungId(), currentUser.getNguoiDungId());
        ChatPermissionService.PermissionResult perm = permissionService.evaluate(currentUser, other);

        return ChatContactResponse.builder()
                .nguoiDungId(other.getNguoiDungId())
                .hoTen(other.getHoTen())
                .vaiTro(permissionService.roleOf(other))
                .trangThaiTaiKhoan(other.getTrangThai())
                .coTheGui(perm.allowed())
                .lyDoKhongGui(perm.allowed() ? null : perm.reason())
                .nguCanh(perm.context())
                .lastMessage(lastMsg != null ? lastMsg.getNoiDung() : null)
                .lastMessageTime(lastMsg != null ? lastMsg.getThoiGianGui() : null)
                .unreadCount(unread)
                .build();
    }

    private NguoiDung requireChatUserByEmail(String email) {
        NguoiDung user = nguoiDungRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng"));
        if (!permissionService.isChatRole(user)) {
            throw new AccessDeniedException("Vai trò hiện tại không được phép sử dụng chat");
        }
        return user;
    }

    private ChatMessageResponse toResponse(TinNhanChat entity, String clientId) {
        return ChatMessageResponse.builder()
                .tinNhanId(entity.getTinNhanId())
                .clientId(clientId)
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
