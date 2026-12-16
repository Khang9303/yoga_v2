package com.yoga.management.chat.controller;

import com.yoga.management.chat.dto.ChatContactResponse;
import com.yoga.management.chat.dto.ChatMessageResponse;
import com.yoga.management.chat.dto.SendChatMessageRequest;
import com.yoga.management.chat.service.ChatService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/chat")
@PreAuthorize("hasAnyRole('HOC_VIEN', 'HLV', 'LE_TAN')")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;

    @GetMapping("/lien-he")
    public ResponseEntity<List<ChatContactResponse>> getContacts(
            Authentication authentication,
            @RequestParam(required = false) String keyword) {
        return ResponseEntity.ok(chatService.getContacts(authentication.getName(), keyword));
    }

    @GetMapping("/hoi-thoai")
    public ResponseEntity<List<ChatContactResponse>> getConversations(Authentication authentication) {
        return ResponseEntity.ok(chatService.getConversations(authentication.getName()));
    }

    @GetMapping("/tin-nhan")
    public ResponseEntity<Page<ChatMessageResponse>> getMessages(
            Authentication authentication,
            @RequestParam Integer voiNguoiId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "30") int size) {
        return ResponseEntity.ok(chatService.getMessages(authentication.getName(), voiNguoiId, page, size));
    }

    @PostMapping("/da-doc")
    public ResponseEntity<Map<String, Object>> markAsRead(
            Authentication authentication,
            @RequestParam Integer voiNguoiId) {
        int updated = chatService.markAsRead(authentication.getName(), voiNguoiId);
        return ResponseEntity.ok(Map.of("updated", updated));
    }

    @GetMapping("/chua-doc/so-luong")
    public ResponseEntity<Map<String, Object>> getUnreadCount(Authentication authentication) {
        return ResponseEntity.ok(Map.of("unreadCount", chatService.getUnreadCount(authentication.getName())));
    }

    @PostMapping("/messages")
    public ResponseEntity<ChatMessageResponse> sendMessage(
            Authentication authentication,
            @Valid @RequestBody SendChatMessageRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(chatService.sendMessage(authentication.getName(), request));
    }
}