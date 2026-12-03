package com.yoga.management.auth;

import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class RoleSecurityMockMvcTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    @DisplayName("Chưa đăng nhập gọi /api/me phải trả về 401 Unauthorized")
    void unauthenticatedUserCallingMe_ShouldReturn401() throws Exception {
        mockMvc.perform(get("/api/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    @DisplayName("Học viên đã đăng nhập gọi /api/me phải trả về 200 OK")
    void studentCallingMe_ShouldReturn200() throws Exception {
        mockMvc.perform(get("/api/me")
                        .with(user("hocvien@yoga.local").roles("HOC_VIEN")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("hocvien@yoga.local"))
                .andExpect(jsonPath("$.vaiTro").value("ROLE_HOC_VIEN"));
    }

    @Test
    @DisplayName("Học viên gọi endpoint của Admin (/api/admin/**) phải trả về 403 Forbidden")
    void studentCallingAdminEndpoint_ShouldReturn403() throws Exception {
        mockMvc.perform(get("/api/admin/phong-tap")
                        .with(user("hocvien@yoga.local").roles("HOC_VIEN")))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));
    }
}