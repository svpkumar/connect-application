package com.randomchat.backend.service;

import com.randomchat.backend.dto.UserSearchResponse;
import com.randomchat.backend.exception.UserNotFoundException;
import com.randomchat.backend.model.Connection;
import com.randomchat.backend.model.ConnectionStatus;
import com.randomchat.backend.model.User;
import com.randomchat.backend.repository.ConnectionRepository;
import com.randomchat.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserService {

    private final UserRepository userRepository;
    private final ConnectionRepository connectionRepository;

    public List<UserSearchResponse> searchUsers(String query, String currentUsername) {
        log.info("User {} searching for: {}", currentUsername, query);

        if (query == null || query.trim().isEmpty()) {
            return List.of();
        }

        User currentUser = userRepository.findByUsername(currentUsername)
                .orElseThrow(() -> new UserNotFoundException("Current user not found"));

        List<User> users = userRepository.searchByUsernameContaining(query.trim(), currentUsername);

        return users.stream()
                .limit(20) // Limit results
                .map(user -> {
                    String connectionStatus = getConnectionStatus(currentUser, user);
                    return UserSearchResponse.builder()
                            .username(user.getUsername())
                            .connectionStatus(connectionStatus)
                            .build();
                })
                .collect(Collectors.toList());
    }

    private String getConnectionStatus(User currentUser, User otherUser) {
        Optional<Connection> connectionOpt = connectionRepository.findConnectionBetweenUsers(currentUser, otherUser);

        if (connectionOpt.isEmpty()) {
            return "NONE";
        }

        Connection connection = connectionOpt.get();

        if (connection.getStatus() == ConnectionStatus.REJECTED) {
            return "NONE";
        }

        if (connection.getStatus() == ConnectionStatus.ACCEPTED) {
            return "ACCEPTED";
        }

        // Status is PENDING
        if (connection.getRequester().getId().equals(currentUser.getId())) {
            return "PENDING_SENT";
        } else {
            return "PENDING_RECEIVED";
        }
    }

    public User getUserByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new UserNotFoundException("User '" + username + "' not found"));
    }
}
