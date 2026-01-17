package com.randomchat.backend.controller;

import com.randomchat.backend.dto.MessageResponse;
import com.randomchat.backend.dto.SendMessageRequest;
import com.randomchat.backend.service.MessageService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
public class MessageController {

    private final MessageService messageService;

    @PostMapping("/send")
    public ResponseEntity<MessageResponse> sendMessage(
            @Valid @RequestBody SendMessageRequest request,
            Authentication authentication) {
        String currentUsername = authentication.getName();
        MessageResponse response = messageService.sendMessage(
                request.getReceiverUsername(),
                request.getContent(),
                currentUsername);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/chat/{username}")
    public ResponseEntity<Page<MessageResponse>> getChatHistory(
            @PathVariable String username,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size,
            Authentication authentication) {
        String currentUsername = authentication.getName();
        Page<MessageResponse> messages = messageService.getChatHistory(username, currentUsername, page, size);
        return ResponseEntity.ok(messages);
    }
}
