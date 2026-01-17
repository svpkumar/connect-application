import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { userAPI, connectionAPI } from '../api/services';
import { format } from 'date-fns';
import './HomePage.css';

const HomePage = () => {
    const { username, logout } = useAuth();
    const navigate = useNavigate();
    const { showSuccess, showError } = useToast();

    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [searchLoading, setSearchLoading] = useState(false);

    const [pendingRequests, setPendingRequests] = useState([]);
    const [requestsLoading, setRequestsLoading] = useState(true);

    const [acceptedConnections, setAcceptedConnections] = useState([]);
    const [connectionsLoading, setConnectionsLoading] = useState(true);

    const [actionLoading, setActionLoading] = useState({});

    // Fetch incoming requests
    const fetchRequests = useCallback(async () => {
        try {
            const response = await connectionAPI.getIncomingRequests();
            setPendingRequests(response.data);
        } catch (error) {
            console.error('Error fetching requests:', error);
        } finally {
            setRequestsLoading(false);
        }
    }, []);

    // Fetch accepted connections
    const fetchConnections = useCallback(async () => {
        try {
            const response = await connectionAPI.getAcceptedConnections();
            setAcceptedConnections(response.data);
        } catch (error) {
            console.error('Error fetching connections:', error);
        } finally {
            setConnectionsLoading(false);
        }
    }, []);

    // Load data on mount
    useEffect(() => {
        fetchRequests();
        fetchConnections();
    }, [fetchRequests, fetchConnections]);

    // Debounced search
    useEffect(() => {
        const timer = setTimeout(async () => {
            if (searchQuery.trim()) {
                setSearchLoading(true);
                try {
                    const response = await userAPI.search(searchQuery);
                    setSearchResults(response.data);
                } catch (error) {
                    console.error('Search error:', error);
                } finally {
                    setSearchLoading(false);
                }
            } else {
                setSearchResults([]);
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [searchQuery]);

    // Send connection request
    const handleSendRequest = async (receiverUsername) => {
        setActionLoading(prev => ({ ...prev, [receiverUsername]: true }));
        try {
            await connectionAPI.sendRequest(receiverUsername);
            showSuccess(`Connection request sent to ${receiverUsername}`);

            // Update search results
            setSearchResults(prev =>
                prev.map(user =>
                    user.username === receiverUsername
                        ? { ...user, connectionStatus: 'PENDING_SENT' }
                        : user
                )
            );
        } catch (error) {
            showError(error.message);
        } finally {
            setActionLoading(prev => ({ ...prev, [receiverUsername]: false }));
        }
    };

    // Accept or reject request
    const handleRespondToRequest = async (requestId, action, requesterUsername) => {
        setActionLoading(prev => ({ ...prev, [`request-${requestId}`]: true }));
        try {
            await connectionAPI.respondToRequest(requestId, action);
            showSuccess(`Request ${action.toLowerCase()}ed`);

            // Remove from pending requests
            setPendingRequests(prev => prev.filter(req => req.requestId !== requestId));

            // If accepted, add to connections
            if (action === 'ACCEPT') {
                setAcceptedConnections(prev => [...prev, requesterUsername]);
            }
        } catch (error) {
            showError(error.message);
        } finally {
            setActionLoading(prev => ({ ...prev, [`request-${requestId}`]: false }));
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleStartChat = (chatUsername) => {
        navigate(`/chat/${chatUsername}`);
    };

    const getConnectionStatusBadge = (status) => {
        switch (status) {
            case 'ACCEPTED':
                return <span className="status-badge status-connected">Connected</span>;
            case 'PENDING_SENT':
                return <span className="status-badge status-pending">Request Sent</span>;
            case 'PENDING_RECEIVED':
                return <span className="status-badge status-received">Request Received</span>;
            default:
                return null;
        }
    };

    return (
        <div className="home-container">
            {/* Header */}
            <header className="home-header">
                <div className="header-left">
                    <div className="logo">
                        <span className="logo-icon">💬</span>
                        <span className="logo-text">Connect</span>
                    </div>
                </div>
                <div className="header-right">
                    <div className="user-info">
                        <span className="user-avatar">{username?.[0]?.toUpperCase()}</span>
                        <span className="user-name">{username}</span>
                    </div>
                    <button onClick={handleLogout} className="logout-btn">
                        <span>Logout</span>
                    </button>
                </div>
            </header>

            <main className="home-main">
                {/* Search Section */}
                <section className="search-section">
                    <h2>Find Users</h2>
                    <div className="search-box">
                        <span className="search-icon">🔍</span>
                        <input
                            type="text"
                            placeholder="Search by username..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        {searchLoading && <span className="search-spinner"></span>}
                    </div>

                    {searchResults.length > 0 && (
                        <div className="search-results">
                            {searchResults.map((user) => (
                                <div key={user.username} className="user-card">
                                    <div className="user-card-avatar">
                                        {user.username[0].toUpperCase()}
                                    </div>
                                    <div className="user-card-info">
                                        <span className="user-card-name">{user.username}</span>
                                        {getConnectionStatusBadge(user.connectionStatus)}
                                    </div>
                                    <div className="user-card-actions">
                                        {user.connectionStatus === 'NONE' && (
                                            <button
                                                onClick={() => handleSendRequest(user.username)}
                                                disabled={actionLoading[user.username]}
                                                className="action-btn action-btn-primary"
                                            >
                                                {actionLoading[user.username] ? 'Sending...' : 'Connect'}
                                            </button>
                                        )}
                                        {user.connectionStatus === 'ACCEPTED' && (
                                            <button
                                                onClick={() => handleStartChat(user.username)}
                                                className="action-btn action-btn-chat"
                                            >
                                                Chat
                                            </button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {searchQuery && !searchLoading && searchResults.length === 0 && (
                        <div className="empty-state">
                            <span className="empty-icon">🔍</span>
                            <p>No users found matching "{searchQuery}"</p>
                        </div>
                    )}
                </section>

                <div className="home-grid">
                    {/* Pending Requests Section */}
                    <section className="requests-section">
                        <h2>
                            Pending Requests
                            {pendingRequests.length > 0 && (
                                <span className="badge">{pendingRequests.length}</span>
                            )}
                        </h2>

                        {requestsLoading ? (
                            <div className="loading-placeholder">Loading...</div>
                        ) : pendingRequests.length > 0 ? (
                            <div className="requests-list">
                                {pendingRequests.map((request) => (
                                    <div key={request.requestId} className="request-card">
                                        <div className="request-avatar">
                                            {request.requesterUsername[0].toUpperCase()}
                                        </div>
                                        <div className="request-info">
                                            <span className="request-name">{request.requesterUsername}</span>
                                            <span className="request-time">
                                                {format(new Date(request.createdAt), 'MMM d, h:mm a')}
                                            </span>
                                        </div>
                                        <div className="request-actions">
                                            <button
                                                onClick={() => handleRespondToRequest(request.requestId, 'ACCEPT', request.requesterUsername)}
                                                disabled={actionLoading[`request-${request.requestId}`]}
                                                className="action-btn action-btn-accept"
                                            >
                                                ✓
                                            </button>
                                            <button
                                                onClick={() => handleRespondToRequest(request.requestId, 'REJECT', request.requesterUsername)}
                                                disabled={actionLoading[`request-${request.requestId}`]}
                                                className="action-btn action-btn-reject"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="empty-state">
                                <span className="empty-icon">📭</span>
                                <p>No pending requests</p>
                            </div>
                        )}
                    </section>

                    {/* Connections Section */}
                    <section className="connections-section">
                        <h2>
                            My Connections
                            {acceptedConnections.length > 0 && (
                                <span className="badge">{acceptedConnections.length}</span>
                            )}
                        </h2>

                        {connectionsLoading ? (
                            <div className="loading-placeholder">Loading...</div>
                        ) : acceptedConnections.length > 0 ? (
                            <div className="connections-list">
                                {acceptedConnections.map((connectionUsername) => (
                                    <div key={connectionUsername} className="connection-card">
                                        <div className="connection-avatar">
                                            {connectionUsername[0].toUpperCase()}
                                        </div>
                                        <span className="connection-name">{connectionUsername}</span>
                                        <button
                                            onClick={() => handleStartChat(connectionUsername)}
                                            className="action-btn action-btn-chat"
                                        >
                                            <span>💬</span> Chat
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="empty-state">
                                <span className="empty-icon">👋</span>
                                <p>No connections yet. Search for users to connect!</p>
                            </div>
                        )}
                    </section>
                </div>
            </main>
        </div>
    );
};

export default HomePage;
