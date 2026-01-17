import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { messageAPI, connectionAPI } from '../api/services';
import { format, isToday, isYesterday } from 'date-fns';
import './ChatPage.css';

const ChatPage = () => {
    const { username: partnerUsername } = useParams();
    const { username: currentUsername } = useAuth();
    const navigate = useNavigate();
    const { showError } = useToast();

    const [messages, setMessages] = useState([]);
    const [messageInput, setMessageInput] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const [isConnected, setIsConnected] = useState(true);
    const [page, setPage] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);

    const messagesEndRef = useRef(null);
    const messagesContainerRef = useRef(null);
    const inputRef = useRef(null);

    // Format timestamp
    const formatMessageTime = (dateString) => {
        const date = new Date(dateString);
        if (isToday(date)) {
            return format(date, 'h:mm a');
        } else if (isYesterday(date)) {
            return `Yesterday ${format(date, 'h:mm a')}`;
        }
        return format(date, 'MMM d, h:mm a');
    };

    // Load initial messages
    const loadMessages = useCallback(async () => {
        try {
            const response = await messageAPI.getChatHistory(partnerUsername, 0, 50);
            const messagesData = response.data.content || [];
            // Reverse to show oldest first
            setMessages(messagesData.reverse());
            setHasMore(!response.data.last);
            setPage(0);
        } catch (error) {
            if (error.message.includes('connected') || error.message.includes('403')) {
                setIsConnected(false);
            }
            showError(error.message);
        } finally {
            setLoading(false);
        }
    }, [partnerUsername, showError]);

    // Verify connection on mount
    useEffect(() => {
        const verifyConnection = async () => {
            try {
                const response = await connectionAPI.getAcceptedConnections();
                const connections = response.data;
                if (!connections.includes(partnerUsername)) {
                    setIsConnected(false);
                    setLoading(false);
                    return;
                }
                await loadMessages();
            } catch (error) {
                showError(error.message);
                setLoading(false);
            }
        };

        verifyConnection();
    }, [partnerUsername, loadMessages, showError]);

    // Scroll to bottom on new messages
    useEffect(() => {
        if (messagesEndRef.current && !loadingMore) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages, loadingMore]);

    // Polling for new messages
    useEffect(() => {
        if (!isConnected) return;

        const pollInterval = setInterval(async () => {
            try {
                const response = await messageAPI.getChatHistory(partnerUsername, 0, 50);
                const newMessages = (response.data.content || []).reverse();

                // Only update if there are new messages
                if (newMessages.length > messages.length ||
                    (newMessages.length > 0 && messages.length > 0 &&
                        newMessages[newMessages.length - 1].messageId !== messages[messages.length - 1].messageId)) {
                    setMessages(newMessages);
                }
            } catch (error) {
                console.error('Polling error:', error);
            }
        }, 3000);

        return () => clearInterval(pollInterval);
    }, [partnerUsername, isConnected, messages.length]);

    // Load older messages
    const loadMoreMessages = async () => {
        if (!hasMore || loadingMore) return;

        setLoadingMore(true);
        const container = messagesContainerRef.current;
        const previousScrollHeight = container?.scrollHeight || 0;

        try {
            const nextPage = page + 1;
            const response = await messageAPI.getChatHistory(partnerUsername, nextPage, 50);
            const olderMessages = (response.data.content || []).reverse();

            setMessages(prev => [...olderMessages, ...prev]);
            setPage(nextPage);
            setHasMore(!response.data.last);

            // Maintain scroll position
            setTimeout(() => {
                if (container) {
                    container.scrollTop = container.scrollHeight - previousScrollHeight;
                }
            }, 10);
        } catch (error) {
            showError(error.message);
        } finally {
            setLoadingMore(false);
        }
    };

    // Send message
    const handleSendMessage = async (e) => {
        e.preventDefault();

        const content = messageInput.trim();
        if (!content || sending) return;

        if (content.length > 5000) {
            showError('Message is too long (max 5000 characters)');
            return;
        }

        setSending(true);

        // Optimistic update
        const tempMessage = {
            messageId: `temp-${Date.now()}`,
            senderUsername: currentUsername,
            receiverUsername: partnerUsername,
            content,
            createdAt: new Date().toISOString(),
            sentByMe: true,
            pending: true,
        };

        setMessages(prev => [...prev, tempMessage]);
        setMessageInput('');

        try {
            const response = await messageAPI.sendMessage(partnerUsername, content);

            // Replace temp message with real message
            setMessages(prev =>
                prev.map(msg =>
                    msg.messageId === tempMessage.messageId ? response.data : msg
                )
            );
        } catch (error) {
            // Remove temp message on error
            setMessages(prev => prev.filter(msg => msg.messageId !== tempMessage.messageId));
            setMessageInput(content);
            showError(error.message);
        } finally {
            setSending(false);
            inputRef.current?.focus();
        }
    };

    // Handle Enter key
    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage(e);
        }
    };

    if (loading) {
        return (
            <div className="chat-container">
                <div className="chat-loading">
                    <div className="chat-spinner"></div>
                    <p>Loading conversation...</p>
                </div>
            </div>
        );
    }

    if (!isConnected) {
        return (
            <div className="chat-container">
                <div className="chat-not-connected">
                    <span className="not-connected-icon">🔒</span>
                    <h2>Not Connected</h2>
                    <p>You need to be connected with {partnerUsername} to chat.</p>
                    <button onClick={() => navigate('/')} className="back-btn">
                        Go Back Home
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="chat-container">
            {/* Chat Header */}
            <header className="chat-header">
                <button onClick={() => navigate('/')} className="back-btn">
                    ← Back
                </button>
                <div className="chat-partner-info">
                    <div className="chat-partner-avatar">
                        {partnerUsername[0].toUpperCase()}
                    </div>
                    <div className="chat-partner-details">
                        <span className="chat-partner-name">{partnerUsername}</span>
                        <span className="chat-status">Connected</span>
                    </div>
                </div>
                <div className="header-spacer"></div>
            </header>

            {/* Messages Container */}
            <div className="messages-container" ref={messagesContainerRef}>
                {hasMore && (
                    <button
                        onClick={loadMoreMessages}
                        className="load-more-btn"
                        disabled={loadingMore}
                    >
                        {loadingMore ? 'Loading...' : 'Load older messages'}
                    </button>
                )}

                {messages.length === 0 ? (
                    <div className="empty-chat">
                        <span className="empty-chat-icon">💬</span>
                        <p>No messages yet. Start the conversation!</p>
                    </div>
                ) : (
                    <div className="messages-list">
                        {messages.map((message) => (
                            <div
                                key={message.messageId}
                                className={`message ${message.sentByMe ? 'message-sent' : 'message-received'} ${message.pending ? 'message-pending' : ''}`}
                            >
                                <div className="message-content">
                                    <p>{message.content}</p>
                                    <span className="message-time">
                                        {formatMessageTime(message.createdAt)}
                                        {message.pending && <span className="pending-indicator">⏳</span>}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <form onSubmit={handleSendMessage} className="message-input-container">
                <div className="message-input-wrapper">
                    <textarea
                        ref={inputRef}
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="Type a message..."
                        rows={1}
                        maxLength={5000}
                        disabled={sending}
                    />
                    <span className="char-count">
                        {messageInput.length}/5000
                    </span>
                </div>
                <button
                    type="submit"
                    className="send-btn"
                    disabled={!messageInput.trim() || sending}
                >
                    {sending ? (
                        <span className="send-spinner"></span>
                    ) : (
                        <span>➤</span>
                    )}
                </button>
            </form>
        </div>
    );
};

export default ChatPage;
