import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom'; // To get the friend's ID from URL
import Header from '../components/Header';
import '../styles/UserChat.css'
import api from '../api';
import { useSocket } from '../context/SocketContext';

// Simple Avatar Placeholder if image fails or is missing
const UserAvatar = ({ src, alt }) => (
  <div 
    className="rounded-circle overflow-hidden d-flex justify-content-center align-items-center bg-secondary" 
    style={{ width: '32px', height: '32px', flexShrink: 0 }}
  >
    {src ? (
      <img src={src} alt={alt} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    ) : (
      <span className="text-white small fw-bold">{alt?.charAt(0) || 'U'}</span>
    )}
  </div>
);

const SendIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" fill="currentColor"/>
  </svg>
);

const UserChatComponent = () => {
  const { userId } = useParams(); // ID of the user we are chatting with
  const navigate = useNavigate();
  const { socket, onlineUsers } = useSocket(); // Use global socket
  
  // State for the friend's details
  const [recipient, setRecipient] = useState({ id: userId, name: 'Loading...', avatar: null });
  
  // State for messages
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false); // For typing indicator
  const [isHistoryLoaded, setIsHistoryLoaded] = useState(false); // To prevent race conditions
  const [activeMessageId, setActiveMessageId] = useState(null); // To show timestamp on hover/tap
  
  const chatBodyRef = useRef(null);
  const textareaRef = useRef(null);
  const typingTimeoutRef = useRef(null); // To manage typing timeout

  // 1. Fetch Recipient Details & Chat History
  useEffect(() => {
    const initChat = async () => {
        setIsHistoryLoaded(false);
        try {
            // A. Get User Details (Name, Avatar)
            const profileRes = await api.get(`/user/getProfile/${userId}`);
            setRecipient({
                id: profileRes.data.profile.userid,
                name: profileRes.data.profile.fullname || profileRes.data.profile.username,
                avatar: profileRes.data.profile.avatar_url
            }); 

            // B. Get Conversation History
            const historyRes = await api.get(`/chat/history/${userId}`);
            
            // Map backend data to UI format if needed
            // Assuming backend returns: [{ sender_id, content, created_at }, ...]
            const formattedMessages = historyRes.data.messages.map(msg => ({
                id: msg.id,
                // FIX: Use String() to ensure the comparison between number and string works correctly.
                sender: String(msg.sender_id) === userId ? 'them' : 'me', // 'them' = friend, 'me' = logged in user
                text: msg.content,
                timestamp: msg.created_at
            }));
            
            setMessages(formattedMessages);
        } catch (error) {
            console.error("Error initializing chat:", error);
            // Fallback for demo if API fails
            setRecipient(prev => ({ ...prev, name: 'Unknown User' }));
        } finally {
            setIsHistoryLoaded(true);
        }
    };

    if (userId) initChat();
  }, [userId]);

// UserChat.jsx

  // 1.5. Set up WebSocket listeners using the global socket
  useEffect(() => {
    if (!socket) return;

    // Let the server know which chat is active to prevent self-push-notifications
    if (userId) {
        socket.emit('active_chat_open', { otherUserId: userId });
    }

    // A. Define Listeners specific to this chat window
    const handleReceiveMessage = (newMsg) => {
      // Only add the message if it's from the user we are currently chatting with
      if (String(newMsg.sender_id) === String(userId)) {
        setMessages(prev => [
          ...prev,
          {
            id: newMsg.id,
            sender: 'them',
            text: newMsg.content,
            timestamp: newMsg.created_at
          }
        ]);
      }
    };

    const handleTyping = ({ senderId }) => {
      if (String(senderId) === String(userId)) {
        setIsTyping(true);
      }
    };

    const handleStopTyping = ({ senderId }) => {
      if (String(senderId) === String(userId)) {
        setIsTyping(false);
      }
    };

    // B. Attach Listeners
    socket.on('receive_message', handleReceiveMessage);
    socket.on('user_typing', handleTyping);
    socket.on('user_stopped_typing', handleStopTyping);

    // C. Cleanup: Detach listeners and notify server on unmount
    // or when the user navigates to a different chat.
    return () => {
      socket.off('receive_message', handleReceiveMessage);
      socket.off('user_typing', handleTyping);
      socket.off('user_stopped_typing', handleStopTyping);
      // Let the server know the chat window is no longer active
      socket.emit('active_chat_close');
    };
  }, [socket, userId]); // Re-run if the socket connection or the chat partner changes

  // 2. Scroll to bottom on new message or when typing indicator appears
  useEffect(() => {
    const chatNode = chatBodyRef.current;
    if (chatNode) {
      // On any message change, scroll to the bottom.
      // This ensures the user always sees the most recent message upon opening the chat or receiving a new one.
      chatNode.scrollTop = chatNode.scrollHeight;
    }
  }, [messages, isTyping]); // This effect now also depends on the typing status

  // 3. Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [inputValue]);

  // 4. Handle input change and emit typing events
  const handleInputChange = (e) => {
    setInputValue(e.target.value);

    if (!socket) return;

    // If not already marked as typing, emit the 'typing' event
    if (!typingTimeoutRef.current) {
      socket.emit('typing', { recipientId: userId });
    } else {
      // If user is already typing, clear the previous timeout
      clearTimeout(typingTimeoutRef.current);
    }

    // Set a new timeout to emit 'stop_typing' after 2 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      if (socket) {
        socket.emit('stop_typing', { recipientId: userId });
      }
      typingTimeoutRef.current = null; // Reset the ref
    }, 2000);
  };

const handleSendMessage = (e) => {
    e.preventDefault();
    const msgContent = inputValue.trim();
    if (msgContent === '' || !socket) return;

    // 1. Optimistic UI Update
    const tempId = `temp_${Date.now()}`;
    const tempMsg = {
        id: tempId,
        sender: 'me',
        text: msgContent,
        timestamp: new Date().toISOString(),
        status: 'sending' // NEW: Add a status for UI feedback
    };
    setMessages(prev => [...prev, tempMsg]);
    setInputValue('');

    // 2. Stop Typing Indicators
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = null;
      socket.emit('stop_typing', { recipientId: userId });
    }

    // 3. Emit message with acknowledgement and a timeout
    socket.timeout(5000).emit('send_message', {
        recipientId: userId,
        content: msgContent
    }, (err, response) => {
        // This callback runs when the server acknowledges the message
        if (err) {
            // The server did not acknowledge in 5 seconds (timeout)
            console.error('Message send timed out.');
            setMessages(prev => prev.map(m => m.id === tempId ? { ...m, status: 'failed' } : m));
        } else if (response && response.success) {
            // Server confirmed success, update the message with real data from DB
            setMessages(prev => prev.map(m => m.id === tempId ? { ...m, id: response.message.id, status: 'sent' } : m));
        } else {
            // Server acknowledged with a failure
            console.error('Message failed to send:', response ? response.error : 'Invalid response from server');
            setMessages(prev => prev.map(m => m.id === tempId ? { ...m, status: 'failed' } : m));
        }
    });
  };

// Convert userId to String ensures it matches the format usually stored in the Set
const isOnline = onlineUsers.has(String(userId));

  return (
    <>
      {/* <Header /> */}
      <div className="chat-container d-flex flex-column">
          
          {/* --- Recipient Bar (New addition for 1-to-1 context) --- avatar */}
          <div className="px-3 pt-3 pb-2 border-bottom border-secondary d-flex align-items-center gap-3 " 
               style={{ backgroundColor: 'rgba(0,0,0,0.2)', cursor: 'pointer' }}
               onClick={() => navigate(`/user/profile/${userId}`)} // Click header to go to their profile
          >
             <UserAvatar src={recipient.avatar} alt={recipient.name} />
             <div>
                <h6 className="m-0 text-white fw-bold">{recipient.name}</h6>
                <small className={`status-text ${isOnline ? 'online' : 'offline'}`}>
                  {isTyping ? 'typing...' : (isOnline ? 'Online' : 'Offline')}
              </small>
             </div>
          </div>

          {/* --- Chat Body --- */}
          <div className="chat-body flex-grow-1 pt-3 px-3" ref={chatBodyRef} style={{ overflowY: 'auto', height:  'calc(80vh)' }}>
            {messages.length === 0 ? (
                // Empty State
                <div className="text-center text-white-50 mt-5">
                    <p>Start a conversation with {recipient.name}</p>
                </div>
            ) : (
                messages.map((message) => {
                    const isMe = message.sender === 'me';
                    const isActive = activeMessageId === message.id;
                    const timeString = new Date(message.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});

                    // A single handler for tap on mobile and to toggle on desktop
                    const handleClick = () => {
                        setActiveMessageId(currentId => currentId === message.id ? null : message.id);
                    };

                    // Handlers for hover on non-touch devices to prevent "sticky hover" on mobile
                    const handleMouseEnter = () => !('ontouchstart' in window) && setActiveMessageId(message.id);
                    const handleMouseLeave = () => !('ontouchstart' in window) && setActiveMessageId(null);

                    return (
                        <div 
                            key={message.id} 
                            className={`d-flex my-2 align-items-center ${isMe ? 'justify-content-end' : 'justify-content-start'}`}
                            onMouseEnter={handleMouseEnter}
                            onMouseLeave={handleMouseLeave}
                            onClick={handleClick}
                        >
                            {/* For my messages, show time on the left */}
                            {isMe && isActive && <div className="text-white-50 mx-2" style={{ fontSize: '0.65rem', whiteSpace: 'nowrap' }}>{timeString}</div>}
                            
                            {/* Avatar for the other user */}
                            {/* {!isMe && (
                                <div className="me-2 mt-1 align-self-start">
                                    <UserAvatar src={recipient.avatar} alt={recipient.name} />
                                </div>
                            )} */}
                            
                            <div 
                                className={`message-bubble p-3 ${isMe ? 'user-message' : 'bot-message'}`} 
                                style={{ maxWidth: '75%', borderRadius: isMe ? '18px 18px 2px 18px' : '18px 18px 18px 2px' }}
                            >
                                <div className="message-text" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                                    {message.text}
                                </div>
                            </div>

                            {/* For their messages, show time on the right */}
                            {!isMe && isActive && <div className="text-white-50 mx-2" style={{ fontSize: '0.65rem', whiteSpace: 'nowrap' }}>{timeString}</div>}
                        </div>
                    );
                })
            )}
            {/* --- Typing Indicator --- */}
            {isTyping && (
              <div className="d-flex my-2 justify-content-start">
                <div className="me-2 mt-1">
                  <UserAvatar src={recipient.avatar} alt={recipient.name} />
                </div>
                <div className="message-bubble bot-message p-3 d-flex align-items-center">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
          </div>
          {/* --- Chat Footer ---  buffer*/}
          <footer className="chat-footer p-2 px-3 pb-4 pt-3">
            <form onSubmit={handleSendMessage} className="input-group align-items-end">
              <textarea
                ref={textareaRef}
                className="form-control"
                placeholder="Type a message..."
                value={inputValue}
                onChange={handleInputChange}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage(e);
                  }
                }}
                rows={1}
                style={{ resize: 'none', overflow: 'hidden', minHeight: '40px', maxHeight: '150px', }}
              />
              <button className="btn send-button" type="submit" disabled={!inputValue.trim()}>
                <SendIcon />
              </button>
            </form>
          </footer>
      </div>

      {/* Used for extra spacing at the bottom on mobile so that the nav bar doesn't cover content */}
            <div 
            className='d-flex d-md-none'
            style={{paddingTop: '50px'}}
            >
            </div>
    </>
  );
};

export default UserChatComponent;