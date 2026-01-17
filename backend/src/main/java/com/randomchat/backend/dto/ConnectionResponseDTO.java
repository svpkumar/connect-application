package com.randomchat.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ConnectionResponseDTO {

    @NotNull(message = "Request ID is required")
    private Long requestId;

    @NotBlank(message = "Action is required")
    private String action; // ACCEPT or REJECT
}
