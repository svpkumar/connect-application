package com.randomchat.backend.controller;

import com.randomchat.backend.dto.ConnectionRequestDTO;
import com.randomchat.backend.dto.ConnectionRequestInfo;
import com.randomchat.backend.dto.ConnectionResponseDTO;
import com.randomchat.backend.service.ConnectionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/connections")
@RequiredArgsConstructor
public class ConnectionController {

    private final ConnectionService connectionService;

    @PostMapping("/request")
    public ResponseEntity<Map<String, String>> sendConnectionRequest(
            @Valid @RequestBody ConnectionRequestDTO request,
            Authentication authentication) {
        String currentUsername = authentication.getName();
        String message = connectionService.sendConnectionRequest(request.getReceiverUsername(), currentUsername);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("message", message));
    }

    @GetMapping("/requests")
    public ResponseEntity<List<ConnectionRequestInfo>> getIncomingRequests(Authentication authentication) {
        String currentUsername = authentication.getName();
        List<ConnectionRequestInfo> requests = connectionService.getIncomingRequests(currentUsername);
        return ResponseEntity.ok(requests);
    }

    @PostMapping("/respond")
    public ResponseEntity<Map<String, String>> respondToRequest(
            @Valid @RequestBody ConnectionResponseDTO response,
            Authentication authentication) {
        String currentUsername = authentication.getName();
        String message = connectionService.respondToRequest(response.getRequestId(), response.getAction(),
                currentUsername);
        return ResponseEntity.ok(Map.of("message", message));
    }

    @GetMapping("/accepted")
    public ResponseEntity<List<String>> getAcceptedConnections(Authentication authentication) {
        String currentUsername = authentication.getName();
        List<String> connections = connectionService.getAcceptedConnections(currentUsername);
        return ResponseEntity.ok(connections);
    }
}
