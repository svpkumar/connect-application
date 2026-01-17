package com.randomchat.backend.repository;

import com.randomchat.backend.model.Connection;
import com.randomchat.backend.model.ConnectionStatus;
import com.randomchat.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ConnectionRepository extends JpaRepository<Connection, Long> {

    // Find connection between two users (bidirectional)
    @Query("SELECT c FROM Connection c WHERE " +
            "(c.requester = :user1 AND c.receiver = :user2) OR " +
            "(c.requester = :user2 AND c.receiver = :user1)")
    Optional<Connection> findConnectionBetweenUsers(@Param("user1") User user1, @Param("user2") User user2);

    // Find all pending requests where user is receiver
    @Query("SELECT c FROM Connection c WHERE c.receiver = :user AND c.status = 'PENDING' ORDER BY c.createdAt DESC")
    List<Connection> findPendingRequestsForUser(@Param("user") User user);

    // Find all accepted connections for a user
    @Query("SELECT c FROM Connection c WHERE (c.requester = :user OR c.receiver = :user) AND c.status = 'ACCEPTED'")
    List<Connection> findAcceptedConnectionsForUser(@Param("user") User user);

    // Check if connection exists with specific status
    @Query("SELECT CASE WHEN COUNT(c) > 0 THEN true ELSE false END FROM Connection c WHERE " +
            "((c.requester = :user1 AND c.receiver = :user2) OR (c.requester = :user2 AND c.receiver = :user1)) " +
            "AND c.status = :status")
    boolean existsByUsersAndStatus(@Param("user1") User user1, @Param("user2") User user2,
            @Param("status") ConnectionStatus status);

    // Find connection by requester and receiver
    Optional<Connection> findByRequesterAndReceiver(User requester, User receiver);

    // Delete connection between users
    @Query("DELETE FROM Connection c WHERE " +
            "(c.requester = :user1 AND c.receiver = :user2) OR " +
            "(c.requester = :user2 AND c.receiver = :user1)")
    void deleteConnectionBetweenUsers(@Param("user1") User user1, @Param("user2") User user2);
}
