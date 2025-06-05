import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3001/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to add JWT token to requests
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Optional: Interceptor to handle responses (e.g., global error handling, token refresh)
apiClient.interceptors.response.use(
  (response) => {
    // Any status code that lie within the range of 2xx cause this function to trigger
    return response;
  },
  (error) => {
    // Any status codes that falls outside the range of 2xx cause this function to trigger
    if (error.response && error.response.status === 401) {
      // Handle unauthorized errors (e.g., token expired)
      // This could involve logging the user out, redirecting to login, or trying to refresh the token.
      console.error('API Error: Unauthorized (401). Token might be invalid or expired.');
      // Example: localStorage.removeItem('token'); localStorage.removeItem('user'); window.location.href = '/login';
      // Ensure this doesn't conflict with AuthContext logic for logout.
    }
    return Promise.reject(error);
  }
);

export default apiClient;
