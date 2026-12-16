package com.yoga.management.chat.controller;

import com.yoga.management.chat.dto.ChatMessageResponse;
import com.yoga.management.chat.dto.SendChatMessageRequest;
import com.yoga.management.chat.service.ChatService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Controller;

import java.security.Principal;

@Controller
@RequiredArgsConstructor
public class ChatStompController {

    private final ChatService chatService;

    @MessageMapping("/chat.gui")
    public ChatMessageResponse handleSend(@Valid @Payload SendChatMessageRequest request, Principal principal) {
        if (principal == null || principal.getName() == null) {
            throw new IllegalArgumentException("Chưa xác thực phiên kết nối chat");
        }
        return chatService.sendMessage(principal.getName(), request);
    }
}
