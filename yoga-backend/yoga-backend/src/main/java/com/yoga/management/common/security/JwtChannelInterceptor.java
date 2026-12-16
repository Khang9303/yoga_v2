package com.yoga.management.common.security;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

@Slf4j
@Component
@RequiredArgsConstructor
public class JwtChannelInterceptor implements ChannelInterceptor {

    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;

    @Override
    public Message<?> preSend(Message<?> message, MessageChannel channel) {
        StompHeaderAccessor accessor =
                MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);

        if (accessor != null && StompCommand.CONNECT.equals(accessor.getCommand())) {
            try {
                String authHeader = accessor.getFirstNativeHeader("Authorization");
                if (!StringUtils.hasText(authHeader) || !authHeader.startsWith("Bearer ")) {
                    throw new IllegalArgumentException("Thiếu token xác thực WebSocket");
                }

                String token = authHeader.substring(7).trim();
                if (!StringUtils.hasText(token)
                        || "null".equalsIgnoreCase(token)
                        || "undefined".equalsIgnoreCase(token)) {
                    throw new IllegalArgumentException("Token WebSocket rỗng hoặc không hợp lệ");
                }

                String email = jwtService.extractEmail(token);
                if (!StringUtils.hasText(email)) {
                    throw new IllegalArgumentException("Token WebSocket không có thông tin người dùng");
                }

                UserDetails userDetails = userDetailsService.loadUserByUsername(email);
                if (!userDetails.isEnabled() || !jwtService.isTokenValid(token, userDetails.getUsername())) {
                    throw new IllegalArgumentException("Token WebSocket đã hết hạn hoặc tài khoản không hoạt động");
                }

                UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(
                                userDetails, null, userDetails.getAuthorities());
                accessor.setUser(authentication);
            } catch (Exception ex) {
                log.warn("[WS CONNECT rejected] {}", ex.getMessage());
                throw ex;
            }
        }

        return message;
    }
}
