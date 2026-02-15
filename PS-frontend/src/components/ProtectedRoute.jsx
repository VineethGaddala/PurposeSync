import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from './useAuth'; // Import the useAuth hook
import LoadingDots from './LoadingDots';

/**
 * A component to protect routes that require authentication.
 * It checks for a 'token' in localStorage.
 * If the token exists and is not expired, it renders the child components.
 * Otherwise, it clears the invalid token and redirects the user to the landing page.
 */
const ProtectedRoute = ({ children }) => {
  // Use the custom hook to get the authentication status
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    // Display a loading indicator while checking authentication status.
    // This provides a better user experience than a blank screen.
    return (
      <div className="vh-100 d-flex justify-content-center align-items-center" style={{backgroundColor: '#0f172a'}}>
        <LoadingDots />
      </div>
    );
  }

  // The useAuth hook already handles decoding, expiry, and cleaning up invalid tokens.
  // We just need to check the isAuthenticated flag provided by the hook.
  if (!isAuthenticated) {
    // If not authenticated, redirect to the landing page.
    return <Navigate to="/" replace />;
  }

  // If authenticated, render the requested component.
  return children;
};

export default ProtectedRoute;