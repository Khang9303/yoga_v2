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
public class ChatMessageResponse {
    private Integer tinNhanId;
    private String clientId;
    private Integer nguoiGuiId;
    private String tenNguoiGui;
    private Integer nguoiNhanId;
    private String tenNguoiNhan;
    private String noiDung;
    private LocalDateTime thoiGianGui;
    private Boolean daDoc;
}
