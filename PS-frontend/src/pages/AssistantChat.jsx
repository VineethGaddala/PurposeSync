import React, { useState, useEffect, useRef } from 'react';
import { useLocation,  useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import Header from '../components/Header';
import '../styles/AssistantChat.css';
import api from '../api';
import Robot from '../assets/icons/Robot.svg';
import ProfileCompletion from '../components/ProfileCompletion';


// SVGs for icons to keep it self-contained
const BotIcon = () => (
  <img src={Robot} alt="Bot Avatar" style={{ width: '24px', height: '24px' }} />
);
// Typing
const SendIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" fill="currentColor"/>
  </svg>
);


const ChatComponent = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [messages, setMessages] = useState([
    { id: 1, sender: 'bot', text: 'I\'m Purpose Ai, here to answer your Deep Dive queries.' },
  ]);
  // const [loadingHistory, setLoadingHistory] = useState(true);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [profileStatus, setProfileStatus] = useState(null); // New state for profile status
  const chatBodyRef = useRef(null);
  const textareaRef = useRef(null);

  
  useEffect(() => {
    const fetchHistory = async () => {
        try {
            const res = await api.get('/user/DeepDive/history');
            if (res.data.messages && res.data.messages.length > 0) {
                setMessages(res.data.messages);
            } else {
              if(profileStatus === 'Basic'){
                setMessages([{ id: 1, sender: 'bot', text: 'Complete the profile to get started.' }]);
              }
            }
        } catch (error) {
            console.error("Error fetching history:", error);
        }
    };

    fetchHistory();
  }, []); // Empty dependency array = runs once on mount

  // Effect to get profile status from token
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setProfileStatus(payload.user.profile_status);
      } catch (error) {
        console.error('Error decoding token:', error);
        setProfileStatus('error'); // Indicate an error state if token is invalid
      }
    } else {
      setProfileStatus('unauthenticated'); // Indicate no token found
    }
  }, []);

  // Effect to scroll to the bottom when new messages are added
  useEffect(() => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (location.state?.initialQuery) {
      setInputValue(location.state.initialQuery);
    }
  }, [location.state]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [inputValue]);



  const handleSendMessage = async (e) => {
    e.preventDefault();
    const userQuery = inputValue.trim();
    if (userQuery === '') return;

    // Prevent sending if profile status is 'Basic'
    if (profileStatus === 'Basic') return;

    // Optimistic UI Update (Show user message immediately)
    const userMsg = { id: Date.now(), sender: 'user', text: userQuery };
    setMessages(prev => [...prev, userMsg]);

    setInputValue('');
    setIsTyping(true);

    try {
      const response = await api.post('/user/DeepDive', { question: userQuery });

      const botMsg = {
        id: Date.now() + 1,
        sender: 'bot',
        text: response.data.answer,
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.error("Error sending message:", error);
      const errorMsg = { id: Date.now(), sender: 'bot', text: 'Sorry, something went wrong.' };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const suggestions = [
    "Hi!",
    "What do you know about me?",
    "Explain my Personality",
    "Let's explore my Career",
    "What are my Strengths?",
    "How my next future might look like?"
  ];

  const isDeepDiveDisabled = profileStatus === 'Basic';

  return (
    <>
        {/* <Header /> */}
        <div className="chat-container d-flex flex-column py-2 " style={{ height: 'calc(100vh )' }}>
          <div 
            className="d-flex align-items-center justify-content-between gap-2 pb-2 pe-2 " 
          >
            <div className="d-flex align-items-center gap-2"
              onClick={() => navigate(-1)} 
              style={{ cursor: 'pointer' }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
              <h4 className='m-0 py-2'>Deep Dive</h4>
            </div>
          
            <button className="btn btn-sm btn-outline-secondary rounded-pill px-3" style={{ fontSize: '0.75rem' }}>Feedback</button>

          </div>
            {/* Header */}
            
            {isDeepDiveDisabled ? (
              <>
              <ProfileCompletion progress={51} />
              <div className='row'>
              <h5 className="mt-5 mb-3 fw-bold col-12 text-center">Deep Dive</h5>
              <p className="mb-0 text-secondary col-12 text-center"  >
                Complete your profile generation to ask personalised queries.
              </p>
              </div>
              </>
              
            ) : (
            <>
            {/* Chat Body */}
              <div className="chat-body flex-grow-1 pt-3 px-3" ref={chatBodyRef} style={{ overflowY: 'auto' }}>
                  {messages.map((message) => (
                  <div key={message.id} className={`d-flex my-3 ${message.sender === 'user' ? 'justify-content-end' : 'justify-content-start'}`}>
                      <div className={`message-bubble d-flex align-items-start p-3 ${message.sender === 'user' ? 'user-message' : 'bot-message'}`}>
                      {/* {message.sender === 'bot' && (
                          <div className="avatar bot-avatar me-3 flex-shrink-0">
                          <BotIcon />
                          </div>
                      )} */}
                      <div className="message-text" >
                        {message.sender === 'bot' ? (
                            <ReactMarkdown>{message.text}</ReactMarkdown> 
                        ) : (
                            message.text
                        )}
                      </div>
                      </div>
                  </div>
                  ))}
                  {isTyping && (
                    <div className="d-flex my-3 justify-content-start">
                      <div className="message-bubble d-flex align-items-start p-3 bot-message">
                        <div className="avatar bot-avatar me-3 flex-shrink-0">
                          <BotIcon />
                        </div>
                        <div className="typing-indicator">
                          <span></span>
                          <span></span>
                          <span></span>
                        </div>
                      </div>
                    </div>
                  )}
              </div>
            
            
            {/* Chat Footer */}
            <footer className="chat-footer p-1 px-3">
                
                <div className="d-flex gap-2 mb-3 overflow-auto" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                  {suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      className="btn btn-sm btn-outline-secondary rounded-pill text-nowrap"
                      onClick={() => setInputValue(suggestion)}
                      type="button"
                      disabled={isDeepDiveDisabled} // Disable suggestions if profile is Basic
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
                <form onSubmit={handleSendMessage} className="input-group align-items-end ">
                <textarea
                    ref={textareaRef}
                    className="form-control"
                    placeholder={isDeepDiveDisabled ? "Complete the profile to begin." : "New message..."}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage(e);
                      }
                    }}
                    rows={1}
                    style={{ resize: 'none', overflow: 'hidden', minHeight: '40px', maxHeight: '150px' }}
                    disabled={isDeepDiveDisabled} // Disable textarea if profile is Basic
                />
                <button className="btn send-button" type="submit" disabled={!inputValue.trim() || isTyping || isDeepDiveDisabled}>
                    <SendIcon />
                </button>
                </form>
                <div className="d-flex justify-content-center align-items-center gap-1 mt-2" onClick={() => setShowInfoModal(true)}>
                  <p className="small text-white-50 mb-0">
                    Purpose Ai can make mistakes. click here!
                  </p>
                </div>
            </footer>
            </>
            )}
    </div>

    {showInfoModal && (
      <div className={`modal fade show d-block`} tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content" style={{ backgroundColor: '#2C2C3E', color: '#E0E0E0', border: '1px solid #3a3a5a' }}>
            <div className="modal-header border-bottom-0">
              <h5 className="modal-title">About Purpose Ai</h5>
              <button type="button" className="btn-close btn-close-white" onClick={() => setShowInfoModal(false)}></button>
            </div>
            <div className="modal-body">
              <p>Purpose Ai is an advanced astrological and life coaching assistant designed to provide deep, insightful, and empathetic answers based on your Vedic Astrology chart.</p>
              <p>It analyzes your planetary positions, dasha cycles, and transits to offer guidance on your personality, career, strengths, and life path.</p>
              <p className="small text-white-50 mt-3">Please remember that while Purpose Ai strives for accuracy, its insights are generated by an AI and should be considered as guidance, not absolute predictions. Always use your own judgment.</p>
            </div>
          </div>
        </div>
      </div>
    )}
    </>
  );
};

export default ChatComponent;