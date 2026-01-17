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
public class ConnectionRequestInfo {
    private Long requestId;
    private String requesterUsername;
    private LocalDateTime createdAt;
}
