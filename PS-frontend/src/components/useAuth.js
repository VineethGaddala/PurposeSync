import { useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';

/**
 * A custom hook to manage authentication state by decoding the JWT token
 * from localStorage. It provides the token, payload, and authentication status.
 */
export function useAuth() { 
  const [auth, setAuth] = useState(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const decodedPayload = jwtDecode(token);
        const isExpired = decodedPayload.exp * 1000 < Date.now();

        if (!isExpired) {
          return {
            token,
            payload: decodedPayload,
            isAuthenticated: true,
            profileStatus: decodedPayload.user?.profile_status,
            userId: decodedPayload.user?.id || decodedPayload.user?.user_id,
          };
        } else {
          localStorage.removeItem('token'); // Clean up expired token
        }
      } catch (error) {
        console.error('Failed to decode token during initial auth check:', error);
        localStorage.removeItem('token'); // Clean up invalid token
      }
    }
    return {
      token: null,
      payload: null,
      isAuthenticated: false,
      profileStatus: null,
      userId: null,
    };
  });

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // This useEffect is now primarily for handling changes to the token
    // (e.g., if it's set/removed elsewhere) or to re-evaluate expiry on mount.
    // For now, we'll just set isLoading to false after the initial check.
    setIsLoading(false);

    // Optional: Add event listener for localStorage changes across tabs
    const handleStorageChange = () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const decodedPayload = jwtDecode(token);
          const isExpired = decodedPayload.exp * 1000 < Date.now();
          if (!isExpired) {
            setAuth({
              token,
              payload: decodedPayload,
              isAuthenticated: true,
              profileStatus: decodedPayload.user?.profile_status,
              userId: decodedPayload.user?.id || decodedPayload.user?.user_id,
            });
          } else {
            localStorage.removeItem('token');
            setAuth({ token: null, payload: null, isAuthenticated: false, profileStatus: null, userId: null });
          }
        } catch (error) {
          console.error('Failed to decode token on storage change:', error);
          localStorage.removeItem('token');
          setAuth({ token: null, payload: null, isAuthenticated: false, profileStatus: null, userId: null });
        }
      } else {
        setAuth({ token: null, payload: null, isAuthenticated: false, profileStatus: null, userId: null });
      }
    };
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Remove the console logs from the hook as they are for debugging the issue.
  // The original logs were:
  // console.log("expire is active");
  // console.log("isAythenticated.")

  return { ...auth, isLoading };
}
       