package com.randomchat.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MessageResponse {
    private Long messageId;
    private String senderUsername;
    private String receiverUsername;
    private String content;
    private LocalDateTime createdAt;
    private boolean sentByMe;
}
