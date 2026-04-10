import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation,  useNavigate } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import '../styles/AssistantChat.css';
import { useAuth } from '../components/useAuth';
import api from '../api';
import Robot from '../assets/icons/Robot.svg';
import ProfileCompletion from '../components/ProfileCompletion';
import FeedbackForm from '../components/FeedbackForm';
import Header from '../components/Header';
import { FaListUl } from 'react-icons/fa';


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
    { id: 1, sender: 'bot', text: 'I\'m Purpose Ai, here to answer your personal queries.' },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [profileStatus, setProfileStatus] = useState(null); // New state for profile status
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const chatBodyRef = useRef(null);
  const textareaRef = useRef(null);  const suggestionsRef = useRef(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const { userId } = useAuth();

  // --- Credit System State ---
  const [remainingCredits, setRemainingCredits] = useState(null);
  const [isLimitReached, setIsLimitReached] = useState(false);
  const [showLimitModal, setShowLimitModal] = useState(false);
  const [isBonusAvailable, setIsBonusAvailable] = useState(false);
  const [isRequestingCredits, setIsRequestingCredits] = useState(false);
  const [isRequestSent, setIsRequestSent] = useState(false);
  const [creditRequestError, setCreditRequestError] = useState(null);
  
  // New function to fetch credits from a dedicated endpoint
  const fetchCredits = useCallback(async () => {
    try {
        const res = await api.get('/user/credits');
        const credits = res.data.credits;
        setRemainingCredits(credits);
        if (credits <= 0) {
            setIsLimitReached(true);
        } else {
            setIsLimitReached(false);
        }
    } catch (error) {
        console.error("Error fetching credits:", error);
        setRemainingCredits(0); // Default to 0 on error to be safe credits
        setIsLimitReached(true);
    }
  }, []);

  useEffect(() => {
    const fetchHistoryAndInitialData = async () => {
        try {
            const res = await api.get('/user/DeepDive/history');
            if (res.data.messages && res.data.messages.length > 0) {
                setMessages(res.data.messages);
            } else {
              if(profileStatus === 'Basic'){
                setMessages([{ id: 1, sender: 'bot', text: 'Complete the profile to get started.' }]);
              }
            }
            await fetchCredits(); // Fetch initial credits
        } catch (error) {
            console.error("Error fetching history:", error);
        }
    };
    fetchHistoryAndInitialData();
  }, [profileStatus, fetchCredits]);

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

  // Effect to scroll to the bottom when new messages are added Story Mode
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

  // Effect to close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Check if the click is outside the suggestions window and not on the toggle button
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target) &&
        !event.target.closest('.suggestion-toggle-button')
      ) {
        setShowSuggestions(false);
        setSelectedCategory(null);
      }
    };

    if (showSuggestions) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showSuggestions]);

  const handleRequestCredits = async () => {
    setIsRequestingCredits(true);
    try {
      // The api instance automatically includes the auth token
      const response = await api.post('/user/request-credits');
      console.log("Credit request response:");

      if (response.status === 201) { // Backend returns 201 on success
        setIsRequestSent(true);
      }
    } catch (err) {
      // The backend returns 400 for pending requests, 401 for not logged in, 500 for server error.
      // The api instance should handle 401 by redirecting.
      // We mainly need to show the user the message from the backend.
      alert(err.response?.data?.message || "Could not process your request.");
      console.error("Credit request error:", err);
    } finally {
      setIsRequestingCredits(false);
    }
  };

  const handleOutOfCredits = async () => {
    setIsLimitReached(true); // Ensure state is consistent
    // Check if bonus is available by fetching profile to see if they have an avatar
    try {
        const profileRes = await api.get('/user/getProfile');
        if (!profileRes.data.avatar_url) {
            setIsBonusAvailable(true);
        }
    } catch (profileError) { 
        console.error("Could not fetch profile to check for bonus", profileError); 
    }
    setShowLimitModal(true); // Show the new modal
  };

  const handleCloseLimitModal = () => {
    setShowLimitModal(false);
    // Reset the 'sent' state so the modal shows the request form next time
    setIsRequestSent(false);
    // Also reset the bonus availability check to ensure it's re-evaluated next time
    setIsBonusAvailable(false);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    const userQuery = inputValue;
    // Prevent sending if input is empty, AI is already typing, or user has limitations
    if (userQuery.trim() === '' || isTyping || profileStatus === 'Basic') return;
    
    // BEFORE: Proactive check based on fetched credits.
    if (remainingCredits !== null && remainingCredits <= 0) {
      await handleOutOfCredits();
      return;
    }
    // Optimistic UI Update (Show user message immediately)
    const userMsg = { id: Date.now(), sender: 'user', text: userQuery };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');

    setIsTyping(true);

    try {
      const response = await api.post('/user/DeepDive', { question: userQuery });

      const botMsg = {
        id: Date.now() + 1, // Use +1 to avoid key collision with user message
        sender: 'bot',
        text: response.data.answer,
      };
      setMessages(prev => [...prev, botMsg]);

    } catch (error) {
      console.error("Error sending message:", error);

      // Handle the specific 403 LIMIT_REACHED error
      if (error.response && error.response.status === 403 && error.response.data.code === 'LIMIT_REACHED') {
        const limitMsg = {
          id: Date.now() + 1,
          sender: 'bot',
          text: error.response.data.message || "You have used all your free queries!"
        };
        setMessages(prev => [...prev, limitMsg]);
        await handleOutOfCredits(); // Show the modal with the bonus check
      } else {
        const messageText = error.response?.data?.message || 'Sorry, something went wrong. Please try again.';
        const errorMsg = { id: Date.now() + 1, sender: 'bot', text: messageText };
        setMessages(prev => [...prev, errorMsg]);
      }
    } finally {
      // AFTER: Always re-fetch credits to get the latest count from the server.
      await fetchCredits();
      setIsTyping(false);
    }
  };

  const suggestions = {
  "Career & Work": [
    "What kind of career or job is best suited for me?",
    "When will I see growth or a big break in my professional life?",
    "Am I meant to work for someone else or start my own business?",
    "How can I overcome the current stress I am facing at work?"
  ],
  "Personality & Traits": [
    "What are my most dominant personality traits?",
    "Why do I behave the way I do in social situations?",
    "Tell me about my hidden talents that I haven't used yet.",
    "Who am I at my core and what is my true nature?"
  ],
  "Strengths & Weaknesses": [
    "What are my top 3 natural strengths I can rely on?",
    "What are the biggest weaknesses I need to work on?",
    "What are the secret opportunities I should be looking for?",
    "What are the hidden threats that might hold me back?"
  ],
  "Love & Relationships": [
    "Tell me about my love life and what to expect.",
    "When will I see a meaningful love relationship in my life?",
    "Am I currently in a relationship that is right for me?",
    "What are my biggest strengths and hurdles in love?"
  ],
  "Money & Finance": [
    "How is my financial future looking over the next few years?",
    "What is my natural relationship with money and wealth?",
    "When is a good time for me to make a big financial move?",
    "Why do I struggle to save money even when I try?"
  ],
  "Brain & Learning": [
    "What is my natural learning style and how do I process info?",
    "Why do I find it hard to focus on certain types of tasks?",
    "How can I improve my memory and mental clarity?",
    "What is the best way for me to learn new, complex skills?"
  ],
  "Life Path & Future": [
    "What does my immediate future look like right now?",
    "Am I on the right track in life or do I need a major change?",
    "What were the key lessons I was supposed to learn from my past?",
    "What are the major life events coming my way this year?"
  ]
};

  const isDeepDiveDisabled = profileStatus === 'Basic';

  return (
    <>
        <style>{`
            .suggestion-item {
                padding: 0.5rem 0.75rem;
                cursor: pointer;
                border-radius: 6px;
                transition: background-color 0.2s;
                color: #E0E0E0;
            }
            .suggestion-item:hover {
                background-color: rgba(255, 255, 255, 0.1);
            }
        `}</style>
        <Header hideTopNav={true} />
        <div className="chat-container d-flex flex-column py-2 " style={{ height: 'calc(100vh)' }}>
          <div 
            className="d-flex align-items-center justify-content-between gap-2 pb-1 pe-2 " 
          >
            <div className="d-flex align-items-center gap-2 ms-1"
              onClick={() => navigate(-1)} 
              style={{ cursor: 'pointer' }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
              <h4 className='m-0 py-2'>Deep Dive</h4>
            </div>

            
          
              <div className="d-flex justify-content-between align-items-center px-3 mt-1">
                <button 
                  className="btn btn-sm btn-outline-secondary rounded-circle d-flex justify-content-center align-items-center mb-1 me-3 me-3" 
                  onClick={() => setShowInfoModal(true)}
                  style={{ width: '24px', height: '24px', padding: 0, fontSize: '0.8rem' }}
                  aria-label="About trait colors"
                >
                  ?
                </button>

                {remainingCredits !== null  && (
                  <div className="text-white-50 small  pb-1">
                    credits: <span className="text-white"> 💎{remainingCredits} </span>
                  </div>
                )}


                {/* <button 
                  className="btn btn-sm btn-outline-secondary rounded-pill px-3" 
                  style={{ fontSize: '0.75rem' }}
                  onClick={() => setShowFeedback(true)}
                >
                  Feedback
                </button> */}
              </div>

              {showFeedback && (
                <div className="position-fixed top-0 start-0 end-0 bottom-0 d-flex justify-content-center align-items-start p-1 overflow-auto" style={{backgroundColor: 'rgba(0,0,0,0.8)', zIndex: 1050}}>
                  <FeedbackForm 
                    userId={userId} 
                    onClose={() => setShowFeedback(false)} 
                  />
                </div>
              )}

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
                  <div key={message.id} className={`d-flex my-3  ${message.sender === 'user' ? 'justify-content-end' : 'justify-content-start'}`}>
                      <div className={`message-bubble d-flex align-items-start p-3 ${message.sender === 'user' ? 'user-message' : 'bot-message'}`}>
                      {/* {message.sender === 'bot' && (
                          <div className="avatar bot-avatar me-3 flex-shrink-0">
                          <BotIcon />
                          </div>
                      )} */}
                      <div className="message-text" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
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
            <footer className="chat-footer p-1 px-2 pb-3 position-relative">
                
                {showSuggestions && (
                  <div ref={suggestionsRef} className="suggestions-window p-3 rounded" style={{
                      position: 'absolute',
                      bottom: '100%',
                      left: '1rem',
                      right: '1rem',
                      marginBottom: '0.5rem',
                      backgroundColor: '#1E1E2E',
                      border: '1px solid #3a3a5a',
                      maxHeight: '40vh',
                      overflowY: 'auto',
                      zIndex: 10
                  }}>
                      {!selectedCategory ? (
                          // Category View
                          <div>
                              <h6 className="text-white-50 mb-3">Choose a category</h6>
                              <ul className="list-unstyled m-0">
                                  {Object.keys(suggestions).map(category => (
                                      <li key={category} className="suggestion-item" onClick={() => setSelectedCategory(category)}>
                                          {category}
                                      </li>
                                  ))}
                              </ul>
                          </div>
                      ) : (
                          // Question View
                          <div>
                              <div className="d-flex align-items-center mb-3">
                                  <button className="btn btn-link text-white-50 p-0 me-2" onClick={() => setSelectedCategory(null)} style={{textDecoration: 'none'}}>
                                      &larr; Back
                                  </button>
                                  <h6 className="text-white m-0">{selectedCategory}</h6>
                              </div>
                              <ul className="list-unstyled m-0">
                                  {suggestions[selectedCategory].map((question, index) => (
                                      <li key={index} className="suggestion-item" onClick={() => {
                                          setInputValue(question);
                                          setShowSuggestions(false);
                                          setSelectedCategory(null);
                                      }}>
                                          {question}
                                      </li>
                                  ))}
                              </ul>
                          </div>
                      )}
                  </div>
                )}
                
                <form onSubmit={handleSendMessage} className="input-group align-items-end pt-2">
                  <div className='suggestion-toggle-button d-flex justify-content-center align-items-center' style={{width:'48px', height:'48px', backgroundColor: 'rgba(155, 140, 247, 0.1)', borderRadius: '10px 0px 0px 10px', cursor: 'pointer'}} onClick={() => { setShowSuggestions(prev => !prev); setSelectedCategory(null); }}>
                      <FaListUl />
                  </div>
                <textarea
                    ref={textareaRef}
                    className="form-control"
                    placeholder={isDeepDiveDisabled ? "Complete the profile to begin." : "Ask a detailed Query..."}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    rows={1}
                    style={{ resize: 'none', overflowY: 'auto', minHeight: '40px', maxHeight: '350px' }} // Disable textarea if profile is Basic or AI is typing
                    disabled={isDeepDiveDisabled || isTyping || isLimitReached}
                />
                <button className="btn send-button" type="submit" disabled={!inputValue.trim() || isTyping || isDeepDiveDisabled }>
                    <SendIcon />
                </button>
                </form>
                {/* <div className="d-flex justify-content-center align-items-center gap-1 mt-2" onClick={() => setShowInfoModal(true)}>
                  <p className="small text-white-50 mb-0">
                    Purpose Ai can make mistakes. click here!
                  </p>
                </div> */}
            </footer>
            
            {/* Used for extra spacing at the bottom on mobile so that the nav bar doesn't cover content */}
            <div 
            className='d-flex d-md-none'
            style={{paddingTop: '50px'}}
            >
            </div>
            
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

    {/* --- NEW: Limit Reached Modal --- Pro-Tip! */}
    {showLimitModal && (
      <div className={`modal fade show d-block`} tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content text-center" style={{ backgroundColor: '#1E1E2E', color: 'white', border: '1px solid #3a3a5a' }}>
            
            {!isRequestSent ? (
              <>
                <div className="modal-header border-bottom-0 justify-content-center">
                  <h5 className="modal-title">Out of Credits?</h5>
                </div>
                <div className="modal-body">
                  <div className="text-4xl mb-3" style={{fontSize: '2.5rem'}}>⏳</div>
                  <p className="text-white-50 mb-4">
                    You've used all your free Deep Dive questions. 
                    Since we are in Beta, you can request a refill for free!
                  </p>

                  {creditRequestError && (
                    <div className="alert alert-danger small p-2 mb-3">
                      {creditRequestError}
                    </div>
                  )}
                  
                  {isBonusAvailable && (
                    <div className="mb-4 p-3 rounded text-center" style={{backgroundColor: 'rgba(155, 140, 247, 0.1)'}}>
                        <h6 className="fw-bold" style={{color: '#9b8cf7'}}>Pro-Tip!</h6>
                        <p className="mb-2 small">
                            Get 1 more free credit instantly by uploading a profile picture.
                        </p>
                        <button 
                            className="btn btn-sm btn-primary" 
                            style={{ backgroundColor: '#7f6edc', border: 'none' }}
                            onClick={() => {
                                handleCloseLimitModal();
                                navigate('/user/profile');
                            }}
                        >
                            Go to Profile
                        </button>
                    </div>
                  )}
                </div>
                <div className="modal-footer border-top-0 justify-content-center gap-3">
                  <button 
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={handleCloseLimitModal}
                  >
                    Close
                  </button>
                  <button 
                    type="button"
                    onClick={handleRequestCredits}
                    disabled={isRequestingCredits}
                    className="btn btn-primary"
                    style={{ backgroundColor: '#7f6edc', border: 'none' }}
                  >
                    {isRequestingCredits ? 'Sending...' : 'Request Refill (+3)'}
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="modal-body py-4">
                  <div className="text-4xl mb-3" style={{fontSize: '2.5rem'}}>✅</div>
                  <h5 className="modal-title mb-2">Request Sent!</h5>
                  <p className="text-white-50 mb-4">
                    The admin will review your request and add credits shortly. 
                    Check back soon!
                  </p>
                  <button 
                    onClick={handleCloseLimitModal}
                    className="btn btn-secondary w-100"
                  >
                    Okay, got it
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    )}
    </>
  );
};

export default ChatComponent;