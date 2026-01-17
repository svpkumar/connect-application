package com.randomchat.backend.controller;

import com.randomchat.backend.dto.UserSearchResponse;
import com.randomchat.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/search")
    public ResponseEntity<List<UserSearchResponse>> searchUsers(
            @RequestParam(required = false, defaultValue = "") String query,
            Authentication authentication) {
        String currentUsername = authentication.getName();
        List<UserSearchResponse> results = userService.searchUsers(query, currentUsername);
        return ResponseEntity.ok(results);
    }
}
