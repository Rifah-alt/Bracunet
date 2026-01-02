import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export const ProtectedRoute = ({ children }) => {
  const { user, getCurrentUser } = useAuth();
  const location = useLocation();

  useEffect(() => {
    // Check if user is authenticated on mount
    const token = localStorage.getItem('token');
    if (!user && token) {
      getCurrentUser().catch(() => {
        // Token is invalid, clear storage
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      });
    }

    // Prevent browser back/forward navigation from accessing protected routes
    const handlePopState = () => {
      const currentToken = localStorage.getItem('token');
      const currentUser = localStorage.getItem('user');
      
      // If no token or user, redirect to login
      if (!currentToken || !currentUser) {
        window.location.replace('/login');
      }
    };

    window.addEventListener('popstate', handlePopState);

    // Replace current history state to prevent back button from being used
    window.history.replaceState(null, '', location.pathname);

    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, [user, getCurrentUser, location.pathname]);

  // Check if user is authenticated
  const token = localStorage.getItem('token');
  if (!user && !token) {
    return <Navigate to="/login" replace />;
  }

  return children;
};
