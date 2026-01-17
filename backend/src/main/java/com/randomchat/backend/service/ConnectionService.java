package com.randomchat.backend.service;

import com.randomchat.backend.dto.ConnectionRequestInfo;
import com.randomchat.backend.exception.*;
import com.randomchat.backend.model.Connection;
import com.randomchat.backend.model.ConnectionStatus;
import com.randomchat.backend.model.User;
import com.randomchat.backend.repository.ConnectionRepository;
import com.randomchat.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ConnectionService {

    private final ConnectionRepository connectionRepository;
    private final UserRepository userRepository;

    @Transactional
    public String sendConnectionRequest(String receiverUsername, String currentUsername) {
        log.info("User {} sending connection request to {}", currentUsername, receiverUsername);

        if (receiverUsername.equals(currentUsername)) {
            throw new ValidationException("Cannot send connection request to yourself");
        }

        User currentUser = userRepository.findByUsername(currentUsername)
                .orElseThrow(() -> new UserNotFoundException("Current user not found"));

        User receiver = userRepository.findByUsername(receiverUsername)
                .orElseThrow(() -> new UserNotFoundException("User '" + receiverUsername + "' not found"));

        // Check if connection already exists
        Optional<Connection> existingConnection = connectionRepository.findConnectionBetweenUsers(currentUser,
                receiver);

        if (existingConnection.isPresent()) {
            Connection connection = existingConnection.get();

            if (connection.getStatus() == ConnectionStatus.PENDING) {
                throw new ConnectionAlreadyExistsException("A connection request already exists");
            }

            if (connection.getStatus() == ConnectionStatus.ACCEPTED) {
                throw new ConnectionAlreadyExistsException("You are already connected with this user");
            }

            // REJECTED status - delete old connection and create new
            if (connection.getStatus() == ConnectionStatus.REJECTED) {
                connectionRepository.delete(connection);
                log.info("Deleted rejected connection between {} and {}", currentUsername, receiverUsername);
            }
        }

        // Create new connection request
        Connection newConnection = Connection.builder()
                .requester(currentUser)
                .receiver(receiver)
                .status(ConnectionStatus.PENDING)
                .build();

        connectionRepository.save(newConnection);
        log.info("Connection request sent from {} to {}", currentUsername, receiverUsername);

        return "Connection request sent successfully";
    }

    public List<ConnectionRequestInfo> getIncomingRequests(String currentUsername) {
        log.info("Getting incoming requests for user: {}", currentUsername);

        User currentUser = userRepository.findByUsername(currentUsername)
                .orElseThrow(() -> new UserNotFoundException("Current user not found"));

        List<Connection> pendingRequests = connectionRepository.findPendingRequestsForUser(currentUser);

        return pendingRequests.stream()
                .map(connection -> ConnectionRequestInfo.builder()
                        .requestId(connection.getId())
                        .requesterUsername(connection.getRequester().getUsername())
                        .createdAt(connection.getCreatedAt())
                        .build())
                .collect(Collectors.toList());
    }

    @Transactional
    public String respondToRequest(Long requestId, String action, String currentUsername) {
        log.info("User {} responding to request {} with action {}", currentUsername, requestId, action);

        Connection connection = connectionRepository.findById(requestId)
                .orElseThrow(() -> new ConnectionNotFoundException("Connection request not found"));

        User currentUser = userRepository.findByUsername(currentUsername)
                .orElseThrow(() -> new UserNotFoundException("Current user not found"));

        // Verify current user is the receiver
        if (!connection.getReceiver().getId().equals(currentUser.getId())) {
            throw new UnauthorizedException("You are not authorized to respond to this request");
        }

        // Verify status is still PENDING
        if (connection.getStatus() != ConnectionStatus.PENDING) {
            throw new ValidationException("This request has already been processed");
        }

        // Update status based on action
        if ("ACCEPT".equalsIgnoreCase(action)) {
            connection.setStatus(ConnectionStatus.ACCEPTED);
            connectionRepository.save(connection);
            log.info("Connection request {} accepted", requestId);
            return "Connection request accepted";
        } else if ("REJECT".equalsIgnoreCase(action)) {
            connection.setStatus(ConnectionStatus.REJECTED);
            connectionRepository.save(connection);
            log.info("Connection request {} rejected", requestId);
            return "Connection request rejected";
        } else {
            throw new ValidationException("Invalid action. Use 'ACCEPT' or 'REJECT'");
        }
    }

    public List<String> getAcceptedConnections(String currentUsername) {
        log.info("Getting accepted connections for user: {}", currentUsername);

        User currentUser = userRepository.findByUsername(currentUsername)
                .orElseThrow(() -> new UserNotFoundException("Current user not found"));

        List<Connection> acceptedConnections = connectionRepository.findAcceptedConnectionsForUser(currentUser);

        List<String> connectedUsernames = new ArrayList<>();
        for (Connection connection : acceptedConnections) {
            if (connection.getRequester().getId().equals(currentUser.getId())) {
                connectedUsernames.add(connection.getReceiver().getUsername());
            } else {
                connectedUsernames.add(connection.getRequester().getUsername());
            }
        }

        return connectedUsernames;
    }

    public boolean isConnected(User user1, User user2) {
        return connectionRepository.existsByUsersAndStatus(user1, user2, ConnectionStatus.ACCEPTED);
    }
}
