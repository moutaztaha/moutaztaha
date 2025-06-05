import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import InventoryPage from './pages/InventoryPage'; // Import InventoryPage
import ProtectedRoute from './components/ProtectedRoute';
import './App.css'; // Keep default App styling for now

// A simple Header/Navigation component to show Login/Logout links
const Navigation = () => {
  const { isAuthenticated, logout, currentUser } = useAuth();

  return (
    <nav style={{ padding: '10px', borderBottom: '1px solid #ccc', marginBottom: '20px' }}>
      <Link to="/" style={{ marginRight: '10px' }}>Dashboard</Link>
      {isAuthenticated() && <Link to="/inventory" style={{ marginRight: '10px' }}>Inventory</Link>}
      {isAuthenticated() ? (
        <>
          <span style={{ marginRight: '10px' }}>
            Welcome, {currentUser?.username} ({currentUser?.role})
          </span>
          <button onClick={() => {
            logout();
            // Navigate to login or home might be handled by ProtectedRoute or here
            // For now, logout just clears state. User will be redirected if on protected route.
          }}>Logout</button>
        </>
      ) : (
        <Link to="/login">Login</Link>
      )}
    </nav>
  );
};

function AppContent() {
  return (
    <Router>
      <Navigation /> {/* Display navigation on all pages */}
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/inventory"
          element={
            <ProtectedRoute> {/* All authenticated users can view, page itself handles finer perms */}
              <InventoryPage />
            </ProtectedRoute>
          }
        />
        {/* Redirect any unknown paths to home, or to login if not authenticated */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
