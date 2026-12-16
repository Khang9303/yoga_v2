package com.yoga.management.chat.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChatContactResponse {
    private Integer nguoiDungId;
    private String hoTen;
    private String vaiTro;
    private Boolean trangThaiTaiKhoan;
    private boolean coTheGui;
    private String lyDoKhongGui;
    private String nguCanh;
    private String lastMessage;
    private LocalDateTime lastMessageTime;
    private long unreadCount;
}
