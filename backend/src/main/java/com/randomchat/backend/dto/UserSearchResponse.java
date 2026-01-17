package com.randomchat.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserSearchResponse {
    private String username;
    private String connectionStatus; // NONE, PENDING_SENT, PENDING_RECEIVED, ACCEPTED
}
