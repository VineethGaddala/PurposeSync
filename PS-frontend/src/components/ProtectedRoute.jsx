import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './useAuth'; // Import the useAuth hook

/**
 * A component to protect routes that require authentication.
 * It checks for a 'token' in localStorage.
 * If the token exists and is not expired, it renders the child components.
 * Otherwise, it clears the invalid token and redirects the user to the login page.
 */
const ProtectedRoute = ({ children }) => {
  // Use the custom hook to get the authentication status
  const { isAuthenticated, isLoading } = useAuth();
  // console.log('isAuthenticated(from protected route):', isAuthenticated, 'isLoading:', isLoading); // Remove this log as it's for debugging the issue.

  if (isLoading) {
    // Optionally render a loading spinner or null while authentication is being determined
    return null; // Or a loading component
  }

  // The useAuth hook already handles decoding, expiry, and cleaning up invalid tokens.
  // We just need to check the isAuthenticated flag provided by the hook.
  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace />;
  }

  return children;
};

export default ProtectedRoute;