import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/ExplorePage.css';
import api from '../api';
import { useAuth } from '../components/useAuth';
import ProfileCompletion from '../components/ProfileCompletion';
import { Container } from 'react-bootstrap';
import DefaultAvatar from '../assets/icons/avatar_3.svg';



export default function ExplorePage() {
  const [filter, setFilter] = useState('Default');
  const [suggestionsData, setSuggestionsData] = useState([]);
  const [originalSuggestions, setOriginalSuggestions] = useState([]);
  const navigate = useNavigate();
  const { profileStatus } = useAuth();
  const [profileProgress, setProfileProgress] = useState(null);

  // Initial fetch of profiles
  const profilesDB = async () => {
    try {
      const response = await api.get('/user/exploreProfiles');
 
      const profilesArray = response.data;
      console.log('Fetched profiles data:', profilesArray); // Debug log to check the structure of fetched data

      const formattedData = profilesArray.map(profile => {
        const scores = profile.scores.overall_sync_score || 0 ;

        // switching to basic single overall score for now.

        // Define score types with their properties   filter
        // const scoreMap = [ 
        //     { type: 'harmony', value: scores.harmony, label: 'collab', class: 'theme-harmony' },
        //     { type: 'resonance', value: scores.resonance, label: 'echo', class: 'theme-resonance' },
        //     { type: 'overall', value: scores.overall, label: 'Sync', class: 'theme-overall' }
        // ];

        // Sort by value descending. The order in scoreMap handles ties (harmony > resonance > overall).
        // scoreMap.sort((a, b) => b.value - a.value);

        // const dominantScore = scoreMap[0];

        return {
          id: profile.userid,
          name: profile.fullname,
          img: profile.avatar_url || profile.img || DefaultAvatar,
          connection_status: profile.connection_status,
          // highestScore: dominantScore.value,
          highestScore: scores, // right now, we are only using the overall score, so this is effectively the same as scores.overall_sync_score
          // scoreLabel: dominantScore.label,
          // scoreType: dominantScore.type,
          scores: scores, // Keep original scores for filtering
        };
      });

      setOriginalSuggestions(formattedData);
      setSuggestionsData(formattedData);
    } catch (err) {
      console.error('profiles retrieve error', err.response || err);
    }
  }

  const handleConnect = async (targetUserId) => {
    try {
      await api.post('/user/connect', { recipientId: targetUserId });
      // Update the status for this specific user in the UI
      setSuggestionsData(prevData => 
        prevData.map(user => 
          user.id === targetUserId ? { ...user, connection_status: 'pending' } : user
        )
      );
    } catch (error) {
      console.error('Failed to send connection request', error);
      alert(error.response?.data?.message || "Could not send request.");
    }
  };

  useEffect(() => {
    if (profileStatus) {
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

  useEffect(() => {
    if (profileStatus && profileStatus !== 'basic') {
      profilesDB();
    }
  }, [profileStatus]);

  // Effect to handle sorting when the filter changes
  useEffect(() => {
    let sortedData;

    switch (filter) {
      case 'Highest Score':
        sortedData = [...originalSuggestions].sort((a, b) => b.highestScore - a.highestScore);
        break;
      // case 'echo':
      //   // Filter for profiles where resonance is dominant, then randomize the order
      //   sortedData = originalSuggestions
      //     .filter(user => user.scoreType === 'resonance')
      //     .sort(() => Math.random() - 0.5);
      //   break;
      // case 'collab':
      //   // Filter for profiles where harmony is dominant, then randomize the order
      //   sortedData = originalSuggestions
      //     .filter(user => user.scoreType === 'harmony')
      //     .sort(() => Math.random() - 0.5);
      //   break;
      default: // 'Default'
        sortedData = [...originalSuggestions];
        break;
    }
    setSuggestionsData(sortedData);

  }, [filter, originalSuggestions]);

// Helper to determine dot color based on score (simulating the screenshot logic) profile
const getStatusColor = (score) => {
  if (score >= 80) return 'status-green'; // High match
  if (score >= 60) return 'status-blue';  // Medium match
  return 'status-orange';                 // Low match
};

  if (profileStatus === 'Basic') {
    return (
      <>
        
        <Container className="d-flex flex-column align-items-center justify-content-center" >
          <ProfileCompletion progress={profileProgress} />
          <div className="text-center mt-4 p-4 rounded shadow-sm" style={{ maxWidth: '350px' }}>
            <h5 className="mt-2 mb-3 fw-bold">Explore Connections</h5>
            <p className="mb-0 text-secondary">
              Complete your profile generation to explore and connect with like-minded people.
            </p>
          </div>
        </Container>
      </>
    );
  }
 
  return (
    <>
    

    <div className="explore-container-wrapper min-vh-100">

      {/* --- Header Section --- */}
      <div className="px-3 mt-2 mb-4 d-flex justify-content-between align-items-center pt-2">
        <h2 className="explore-title m-0">Explore</h2>
        
        {/* Filter Dropdown */}
        <div className="custom-select-wrapper">
          <select 
            className="form-select custom-filter-select" 
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="Default">Default</option>
            <option value="Highest Score">Highest Score</option>
            {/* <option value="echo">Echo</option>
            <option value="collab">Collab</option> */}
          </select>
        </div>
      </div>

      {/* --- Suggestions List --- */}
      <div className="suggestions-list-container px-3 pb-4">
        <div className="d-flex flex-column gap-1">
          {suggestionsData.map((user) => (
            <div key={user.id} className={`explore-card p-2 d-flex align-items-center`}>
              
              {/* Avatar */}
              <div className=' d-flex align-items-center justify-content-center pe-2'>
                <img 
                src={user.img} 
                alt={user.name} 
                className="avatar-img rounded-circle"
                onClick={() => navigate(`/user/profile/${user.id}`)}
                style={{ cursor: 'pointer', width: '40px', height: '40px', objectFit: 'cover' }}
                />
              </div>

              {/* Name & Status Dot */}
              <div className="d-flex align-items-center flex-grow-1 ms-md-3">
                <p className="user-name m-0 text-truncate">{user.name.length > 7 ? `${user.name.substring(0, 10)}...` : user.name}</p>
              </div>


              

              {/* Sync Score & Connect Button (Right aligned group) */}
              <div className="d-flex align-items-center gap-3">
                <span className="sync-score-text">
                  {/* {user.scoreLabel}: <span className="score-val">{user.highestScore}%</span> */}
                  sync :  <span className="score-val">{user.scores}%</span>
                </span>
                <div className={`status-dot ${getStatusColor(user.scores)} `}></div>
                {user.connection_status === 'accepted' ? (
                  <button className="btn btn-chat-sm" onClick={() => navigate(`/chat/${user.id}`)}>Chat</button>
                ) : user.connection_status === 'pending' ? (
                  <button className="btn btn-requested-sm" disabled>Requested</button>
                ) : (
                  <button 
                    className="btn btn-connect-sm"
                    onClick={() => handleConnect(user.id)}
                  >
                    Connect
                  </button>
                )}
              </div>

            </div>
          ))}
        </div>
      </div>

      {/* Used for extra spacing at the bottom on mobile so that the nav bar doesn't cover content */}
            <div 
            className='d-flex d-md-none'
            style={{paddingTop: '50px'}}
            >
            </div>

    </div>
    </>
  );
}