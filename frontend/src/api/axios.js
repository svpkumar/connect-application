import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear auth data and redirect to login
      localStorage.removeItem('authToken');
      localStorage.removeItem('authUsername');
      window.location.href = '/login';
    }
    
    // Extract error message
    const message = error.response?.data?.message || 
                   getDefaultErrorMessage(error.response?.status) ||
                   'An unexpected error occurred';
    
    return Promise.reject(new Error(message));
  }
);

function getDefaultErrorMessage(status) {
  switch (status) {
    case 400:
      return 'Invalid request. Please check your input.';
    case 403:
      return "You don't have permission for this action.";
    case 404:
      return 'Resource not found.';
    case 409:
      return 'This action conflicts with existing data.';
    case 500:
      return 'Server error. Please try again later.';
    default:
      return null;
  }
}

export default api;
