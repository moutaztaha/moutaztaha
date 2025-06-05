import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, currentUser, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    // Show a loading spinner or some placeholder while checking auth status
    return <div>Loading authentication status...</div>;
  }

  if (!isAuthenticated()) {
    // User not authenticated, redirect to login page
    // Pass the current location so we can redirect back after login
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    // If roles are specified, check if the current user's role is allowed
    const userRole = currentUser?.role; // Assuming currentUser has a 'role' property
    if (!userRole || !allowedRoles.includes(userRole)) {
      // User's role is not allowed, redirect to an unauthorized page or home
      // For simplicity, redirecting to home, but a dedicated "Unauthorized" page is better.
      console.warn(`User role '${userRole}' not in allowed roles: ${allowedRoles.join(', ')}. Redirecting.`);
      return <Navigate to="/" replace />; // Or to a specific "/unauthorized" page
    }
  }

  // User is authenticated and (if specified) has an allowed role
  return children;
};

export default ProtectedRoute;
