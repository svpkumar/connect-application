package com.randomchat.backend.service;

import com.randomchat.backend.dto.MessageResponse;
import com.randomchat.backend.exception.UnauthorizedException;
import com.randomchat.backend.exception.UserNotFoundException;
import com.randomchat.backend.model.Message;
import com.randomchat.backend.model.User;
import com.randomchat.backend.repository.MessageRepository;
import com.randomchat.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class MessageService {

    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final ConnectionService connectionService;

    @Transactional
    public MessageResponse sendMessage(String receiverUsername, String content, String currentUsername) {
        log.info("User {} sending message to {}", currentUsername, receiverUsername);

        User sender = userRepository.findByUsername(currentUsername)
                .orElseThrow(() -> new UserNotFoundException("Sender not found"));

        User receiver = userRepository.findByUsername(receiverUsername)
                .orElseThrow(() -> new UserNotFoundException("Receiver '" + receiverUsername + "' not found"));

        // Verify connection exists and is ACCEPTED
        if (!connectionService.isConnected(sender, receiver)) {
            throw new UnauthorizedException("You must be connected to send messages to this user");
        }

        Message message = Message.builder()
                .sender(sender)
                .receiver(receiver)
                .content(content)
                .build();

        Message savedMessage = messageRepository.save(message);
        log.info("Message sent from {} to {}", currentUsername, receiverUsername);

        return mapToMessageResponse(savedMessage, currentUsername);
    }

    public Page<MessageResponse> getChatHistory(String partnerUsername, String currentUsername, int page, int size) {
        log.info("Getting chat history between {} and {}, page: {}, size: {}", currentUsername, partnerUsername, page,
                size);

        User currentUser = userRepository.findByUsername(currentUsername)
                .orElseThrow(() -> new UserNotFoundException("Current user not found"));

        User partner = userRepository.findByUsername(partnerUsername)
                .orElseThrow(() -> new UserNotFoundException("User '" + partnerUsername + "' not found"));

        // Verify connection exists and is ACCEPTED
        if (!connectionService.isConnected(currentUser, partner)) {
            throw new UnauthorizedException("You must be connected to view chat history with this user");
        }

        Pageable pageable = PageRequest.of(page, size);
        Page<Message> messages = messageRepository.findMessagesBetweenUsers(currentUser, partner, pageable);

        return messages.map(message -> mapToMessageResponse(message, currentUsername));
    }

    private MessageResponse mapToMessageResponse(Message message, String currentUsername) {
        return MessageResponse.builder()
                .messageId(message.getId())
                .senderUsername(message.getSender().getUsername())
                .receiverUsername(message.getReceiver().getUsername())
                .content(message.getContent())
                .createdAt(message.getCreatedAt())
                .sentByMe(message.getSender().getUsername().equals(currentUsername))
                .build();
    }
}
