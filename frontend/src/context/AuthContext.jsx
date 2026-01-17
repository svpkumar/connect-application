import { createContext, useState, useContext, useEffect, useCallback } from 'react';

const AuthContext = createContext(null);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [username, setUsername] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    // Check token validity by decoding JWT
    const isTokenValid = useCallback((token) => {
        if (!token) return false;

        try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            const exp = payload.exp * 1000; // Convert to milliseconds
            return Date.now() < exp;
        } catch {
            return false;
        }
    }, []);

    // Check auth on mount
    useEffect(() => {
        const storedToken = localStorage.getItem('authToken');
        const storedUsername = localStorage.getItem('authUsername');

        if (storedToken && storedUsername && isTokenValid(storedToken)) {
            setToken(storedToken);
            setUsername(storedUsername);
            setIsAuthenticated(true);
        } else {
            // Clear invalid/expired token
            localStorage.removeItem('authToken');
            localStorage.removeItem('authUsername');
        }

        setLoading(false);
    }, [isTokenValid]);

    const login = useCallback((newToken, newUsername) => {
        localStorage.setItem('authToken', newToken);
        localStorage.setItem('authUsername', newUsername);
        setToken(newToken);
        setUsername(newUsername);
        setIsAuthenticated(true);
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem('authToken');
        localStorage.removeItem('authUsername');
        setToken(null);
        setUsername(null);
        setIsAuthenticated(false);
    }, []);

    const value = {
        isAuthenticated,
        username,
        token,
        loading,
        login,
        logout,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;
