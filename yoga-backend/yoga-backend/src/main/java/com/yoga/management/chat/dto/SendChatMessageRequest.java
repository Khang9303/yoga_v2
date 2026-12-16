package com.yoga.management.chat.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class SendChatMessageRequest {

    @NotNull(message = "Người nhận không được để trống")
    private Integer nguoiNhanId;

    @NotBlank(message = "Nội dung tin nhắn không được để trống")
    @Size(max = 2000, message = "Nội dung tối đa 2000 ký tự")
    private String noiDung;

    private String clientId;
}
