import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import io from 'socket.io-client';
import { useLocation } from 'react-router-dom';

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const socketRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem('token');

    // Determine if a connection attempt is needed
    // Connect if token exists AND (no socket yet OR existing socket is not connected)
    const shouldConnect = token && (!socketRef.current || !socketRef.current.connected);
    // Disconnect if no token exists AND a socket connection is active
    const shouldDisconnect = !token && socketRef.current;

    if (shouldConnect) {
      // Disconnect any existing (potentially broken) socket before creating a new one
      if (socketRef.current && !socketRef.current.connected) {
        console.log('SocketContext: Disconnecting stale socket before reconnecting.');
        socketRef.current.disconnect();
        socketRef.current = null;
        setSocket(null);
      }

      console.log('SocketContext: Attempting to connect socket...');
      const newSocket = io(import.meta.env.VITE_SERVER_URL || 'http://localhost:3000', {
        auth: { token },
        transports: ['websocket'],
      });
      socketRef.current = newSocket;
      setSocket(newSocket);

      // Global Listeners
      newSocket.on('connect', () => {
          console.log('SocketContext: Socket connected!');
          newSocket.emit('get_friends_status');
      });
      newSocket.on('disconnect', (reason) => {
          console.log('SocketContext: Socket disconnected:', reason);
          // Clear the socket reference if it truly disconnected
          if (socketRef.current === newSocket) {
            socketRef.current = null;
            setSocket(null);
          }
      });
      newSocket.on('connect_error', (error) => {
          console.error('SocketContext: Socket connection error:', error);
          // Clear the socket reference on connection error to allow retry
          if (socketRef.current === newSocket) {
            socketRef.current = null;
            setSocket(null);
          }
      });

      newSocket.on('friends_status', (ids) => {
          setOnlineUsers(new Set(ids));
      });
      newSocket.on('user_online', ({ userId }) => {
          setOnlineUsers(prev => new Set(prev).add(userId));
      });
      newSocket.on('user_offline', ({ userId }) => {
          setOnlineUsers(prev => {
              const next = new Set(prev);
              next.delete(userId);
              return next;
          });
      });

    }
    else if (shouldDisconnect) {
      console.log('SocketContext: User logged out, disconnecting socket.');
      socketRef.current.disconnect();
      socketRef.current = null;
      setSocket(null);
    }
    // If token exists and socketRef.current is connected, do nothing.
    // If token does not exist and socketRef.current is null, do nothing.
  }, [location]); // Re-run this logic on every navigation

  // Effect for handling tab visibility changes to maintain socket connection
  useEffect(() => {
      if (!socket) return;

      // Handle "Tab Wake Up"
      const handleVisibilityChange = () => {
          if (document.visibilityState === 'visible') {
              console.log("SocketContext: Tab woke up! Checking socket...");
              
              // If socket is disconnected, force a reconnect
              if (!socket.connected) {
                  console.log("SocketContext: Socket dead. Reconnecting...");
                  socket.connect(); 
              }
          }
      };

      document.addEventListener('visibilitychange', handleVisibilityChange);

      return () => {
          document.removeEventListener('visibilitychange', handleVisibilityChange);
      };
  }, [socket]); // Re-attach if the socket instance changes
  // This effect handles the final cleanup when the app is closed.
  useEffect(() => {
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  return (
    <SocketContext.Provider value={{ socket, onlineUsers }}>
      {children}
    </SocketContext.Provider>
  );
};