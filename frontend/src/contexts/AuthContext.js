import React, { createContext, useState, useContext, useEffect } from 'react';
import apiClient from '../services/api'; // Import the configured Axios instance

// Create Context
const AuthContext = createContext(null);

// Custom hook to use AuthContext
export const useAuth = () => {
  return useContext(AuthContext);
};

// AuthProvider Component
export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true); // For initial check

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (storedToken && storedUser) {
      setToken(storedToken);
      setCurrentUser(JSON.parse(storedUser));
      // TODO: Optionally validate token with backend here
      // For example, by making a /api/auth/me request
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    try {
      const response = await apiClient.post('/auth/login', { username, password });
      const { token: apiToken, user: apiUser } = response.data;

      localStorage.setItem('token', apiToken);
      localStorage.setItem('user', JSON.stringify(apiUser));
      setToken(apiToken);
      setCurrentUser(apiUser);

      // The Authorization header will be set by the axios interceptor for subsequent requests
      // apiClient.defaults.headers.common['Authorization'] = `Bearer ${apiToken}`; // Not needed due to interceptor
      return apiUser;
    } catch (error) {
      console.error('[AuthContext.login] Login API error:', error.response?.data?.message || error.message);
      // Remove potentially stale token/user data if login fails
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      setToken(null);
      setCurrentUser(null);
      throw error; // Re-throw error so LoginPage can catch it and display a message
    }
  };

  const logout = () => {
    console.log('[AuthContext.logout] Logging out user');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setCurrentUser(null);
    // Optionally, redirect to login page or make an API call to invalidate session/token on backend
  };

  const isAuthenticated = () => {
    return !!token && !!currentUser;
  };

  const value = {
    currentUser,
    token,
    isAuthenticated,
    login,
    logout,
    loading // Export loading state for initial auth check
  };

  // Don't render children until initial auth check is complete
  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
