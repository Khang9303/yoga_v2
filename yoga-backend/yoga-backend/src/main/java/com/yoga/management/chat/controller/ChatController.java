package com.yoga.management.chat.controller;

import com.yoga.management.chat.dto.ChatContactResponse;
import com.yoga.management.chat.dto.ChatMessageResponse;
import com.yoga.management.chat.dto.SendChatMessageRequest;
import com.yoga.management.chat.service.ChatService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;

    @GetMapping("/contacts")
    public ResponseEntity<List<ChatContactResponse>> getContacts(Authentication authentication) {
        return ResponseEntity.ok(chatService.getContacts(authentication.getName()));
    }

    @GetMapping("/messages/{otherUserId}")
    public ResponseEntity<List<ChatMessageResponse>> getMessages(
            Authentication authentication,
            @PathVariable Integer otherUserId) {
        return ResponseEntity.ok(chatService.getMessagesAndMarkRead(authentication.getName(), otherUserId));
    }

    @PostMapping("/messages")
    public ResponseEntity<ChatMessageResponse> sendMessage(
            Authentication authentication,
            @Valid @RequestBody SendChatMessageRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(chatService.sendMessage(authentication.getName(), request));
    }
}
