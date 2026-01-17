import api from './axios';

// Auth API
export const authAPI = {
    signup: (username, password) =>
        api.post('/auth/signup', { username, password }),

    login: (username, password) =>
        api.post('/auth/login', { username, password }),
};

// User API
export const userAPI = {
    search: (query) =>
        api.get('/users/search', { params: { query } }),
};

// Connection API
export const connectionAPI = {
    sendRequest: (receiverUsername) =>
        api.post('/connections/request', { receiverUsername }),

    getIncomingRequests: () =>
        api.get('/connections/requests'),

    respondToRequest: (requestId, action) =>
        api.post('/connections/respond', { requestId, action }),

    getAcceptedConnections: () =>
        api.get('/connections/accepted'),
};

// Message API
export const messageAPI = {
    sendMessage: (receiverUsername, content) =>
        api.post('/messages/send', { receiverUsername, content }),

    getChatHistory: (username, page = 0, size = 50) =>
        api.get(`/messages/chat/${username}`, { params: { page, size } }),
};
