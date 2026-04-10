import  { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Header from '../components/Header'
import { Container } from 'react-bootstrap'
import ProfileCompletion from '../components/ProfileCompletion'
import '../styles/Friends.css'
import { useSocket } from '../context/SocketContext';
import api from '../api';
import { useAuth } from '../components/useAuth';
import DefaultAvatar from '../assets/icons/avatar_3.svg';

export default function FriendsPage() {
  // 1. Consume Context
  const { socket, onlineUsers } = useSocket(); 
  const [profileProgress, setProfileProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [connections, setConnections] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const { profileStatus } = useAuth();

  useEffect(() => {
    if (profileStatus) {
      fetchFriendsData();

      switch(profileStatus){
        case 'basic':
          setProfileProgress(51);
          break;
        
        case 'completed':
          setProfileProgress(95);
          break;

        case 'hide':
          setProfileProgress(110);
          break;

        default:
          setProfileProgress(51);
          break;
      }   
    }
  }, [profileStatus]);

  // 2. Real-time Message Listener (Using Global Socket)
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (newMsg) => {
        setConnections(prev => {
             // 1. Find the friend who sent the message
             const senderIndex = prev.findIndex(c => c.id === newMsg.sender_id);
             
             // If the sender isn't in your connections list, do nothing
             if (senderIndex === -1) return prev;
             
             // 2. Create a copy of that friend object and update it
             const updatedFriend = { 
                 ...prev[senderIndex], 
                 unread: (prev[senderIndex].unread || 0) + 1, // Safely increment
                 message: newMsg.content // Update the preview text
             };

             // 3. Create a new array WITHOUT the old friend object
             const others = prev.filter(c => c.id !== newMsg.sender_id);

             // 4. Return new array: [Updated Friend at Top, ...Everyone Else]
             return [updatedFriend, ...others];
        });
    };

    // Attach Listener
    socket.on('receive_message', handleNewMessage);

    // CLEANUP: Very Important! 
    // We must detach THIS specific listener when leaving Friends page
    // otherwise it will keep running in the background twice.
    return () => {
        socket.off('receive_message', handleNewMessage);
    };
  }, [socket]);

  const fetchFriendsData = async () => {
    try {
      setLoading(true);
      // Fetch accepted connections
      const connectionsRes = await api.get('/user/connections');
      const formattedConnections = connectionsRes.data.map(conn => ({
        ...conn,
        id: conn.userid,
        name: conn.fullname,
        img: conn.avatar_url || DefaultAvatar, 
        message: conn.last_message || 'Say hi!', 
        unread: parseInt(conn.unread_count) || 0, 
      }));
      setConnections(formattedConnections);

      // Fetch suggestions (reusing explore page logic)
      // const suggestionsRes = await api.get('/user/exploreprofiles');
      // const formattedSuggestions = suggestionsRes.data.slice(0, 4).map(sugg => ({ // Take first 4
      //   id: sugg.userid,
      //   name: sugg.fullname,
      //   img: `https://i.pravatar.cc/300?u=${sugg.userid}`,
      //   score: sugg.score ?? (Math.floor(Math.random() * 40) + 60),
      //   connection_status: sugg.connection_status,
      // }));
      // setSuggestions(formattedSuggestions);

    } catch (error) {
      console.error("Failed to fetch friends data", error);
    }finally {
      // 2. ADD THIS: Turn off loading regardless of success or error
      setLoading(false);
    }
  }; 

  const handleConnect = async (targetUserId) => {
    try {
      await api.post('/user/connect', { recipientId: targetUserId });
      setSuggestions(prevData => 
        prevData.map(user => 
          user.id === targetUserId ? { ...user, connection_status: 'pending' } : user
        )
      );
    } catch (error) {
      console.error('Failed to send connection request', error);
      alert(error.response?.data?.message || "Could not send request.");
    }
  };

  return (
    <>
      <Header />

      {profileProgress !== 51 && (
        <div className="friends-container-wrapper min-vh-100">

      {/* --- Part 1: Your Connections --- */}
      <div className="section-container px-3 my-4" >
        <div className="d-flex justify-content-between align-items-end mb-3 px-1">
          <h5 className=" m-0" id='section-title'>Your Connections</h5>
          <Link to={`/user/Explore`} className="view-link">Explore</Link>
        </div>

        {/* 3. UPDATED LOGIC HERE */}
        { loading ? (
            // STATE A: Loading Spinner or Placeholder
            <div className="text-center mt-5 text-secondary">
               <p>Loading connections...</p>
            </div>
        ) : connections.length > 0 ? (
            // STATE B: List of Connections
            <div className="connections-list d-flex flex-column gap-2" >
              {connections.map((friend) => (
                <div key={friend.id} className="connection-card p-2 d-flex align-items-center">
                  {/* ... your existing connection card code ... */}
                  {/* Avatar, Name, Message, Badge logic remains the same */}
                   <div className="avatar-wrapper me-3">
                    <img 
                      src={friend.img} 
                      alt={friend.name} 
                      className="avatar-img rounded-circle" 
                      onClick={() => navigate(`/user/profile/${friend.id}`)}
                      style={{ cursor: 'pointer' }}
                    />
                    {onlineUsers.has(String(friend.id)) && <div className="online-indicator"></div>}
                  </div>
                  
                  <div className="connection-info flex-grow-1" onClick={() => navigate(`/user/chat/${friend.id}`)}>
                    <h6 className="friend-name m-0">{friend.name}</h6>
                    <p className={`friend-message m-0 ${friend.unread > 0 ? 'text-highlight' : ''}`}>
                      {friend.message}
                    </p>
                  </div>

                  <div className="connection-status text-end">
                    {friend.unread > 0 && (
                      <span className="badge-count d-flex align-items-center justify-content-center">
                        {friend.unread}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
        ) : (
            // STATE C: Actually Empty (No Friends)
            <div className="connections-list d-flex flex-column gap-2">
              <p className="text-center text-light mt-5" style={{opacity:'80%'}}>Explore to collab or connect with like-minded people.</p>
              <Link to={`/user/Explore`} className="view-link btn-connect text-center">Explore</Link>
            </div> 
        )}
      </div>

      

      {/* --- Part 2: Suggested New Connections --- */}
      {/* <div className="section-container px-3 pb-5">
        <div className="d-flex justify-content-between align-items-end mb-3 px-1">
          <h5 className=" m-0" id='section-title'>Suggested New Connections</h5>
          <a href="/user/Friends/explore" className="view-link">View more</a>
        </div>

        <div className="row g-3 flex-nowrap overflow-auto pb-2 hide-scrollbar">
          {suggestions.map((suggestion) => (
            <div key={suggestion.id} className="col-6">
              <div className="suggestion-card p-3 text-center h-100 d-flex flex-column align-items-center">
                <div className="suggestion-img-wrapper mb-3">
                   <img 
                    src={suggestion.img} 
                    alt={suggestion.name} 
                    className="suggestion-img rounded-circle" 
                    onClick={() => navigate(`/user/profile/${suggestion.id}`)}
                    style={{ cursor: 'pointer' }}
                   />
                </div>
                <h6 className="friend-name mb-1">{suggestion.name}</h6>
                <p className="sync-score mb-3">Sync Score: {suggestion.score}%</p>
                <div className="mt-auto w-100">
                  {suggestion.connection_status === 'accepted' ? (
                    <button className="btn btn-chat-sm w-100" onClick={() => navigate(`/chat/${suggestion.id}`)}>Chat</button>
                  ) : suggestion.connection_status === 'pending' ? (
                    <button className="btn btn-requested-sm w-100" disabled>Requested</button>
                  ) : (
                    <button 
                      className="btn btn-connect w-100"
                      onClick={() => handleConnect(suggestion.id)}
                    >
                      Connect
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div> */}
      {/* Used for extra spacing at the bottom on mobile so that the nav bar doesn't cover content */}
            <div 
            className='d-flex d-md-none'
            style={{paddingTop: '50px'}}
            >
            </div>

    </div>
      )}

      {profileProgress === 51 && (
        <Container className="friends-container d-flex flex-column align-items-center justify-content-center">
          <ProfileCompletion progress={profileProgress} />
          <div className="friends-info text-center mt-4 p-4 rounded shadow-sm ">
            <h5 className="mt-2 mb-3 fw-bold ">Friends</h5>
            <p className="mb-0 text-secondary">
              Complete your profile to get personalised connections that syncs to your personality!
            </p>
          </div>
        </Container>
      )}
    </>
  )
}
