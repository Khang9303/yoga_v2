package com.yoga.management.auth.oauth2;

import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationFailureHandler;
import org.springframework.stereotype.Component;

@Component
@Slf4j
public class GoogleOAuth2FailureHandler extends SimpleUrlAuthenticationFailureHandler {

    @Value("${app.oauth2.failure-redirect-url:http://localhost:5173/dang-nhap?oauth2Error=true}")
    private String failureRedirectUrl;

    @Override
    public void onAuthenticationFailure(
            HttpServletRequest request,
            HttpServletResponse response,
            AuthenticationException exception) throws IOException, ServletException {

        String reason = (exception != null && exception.getMessage() != null && !exception.getMessage().isBlank())
                ? exception.getMessage()
                : "Đăng nhập Google thất bại hoặc đã bị hủy";

        log.warn("OAuth2 Google authentication failed: {}", reason);

        String sep = failureRedirectUrl.contains("?") ? "&" : "?";
        String targetUrl = failureRedirectUrl
                + sep + "error=" + URLEncoder.encode(reason, StandardCharsets.UTF_8);

        getRedirectStrategy().sendRedirect(request, response, targetUrl);
    }
}
