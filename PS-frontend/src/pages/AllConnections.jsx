import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/AllConnections.css';

export default function AllConnections({ onBack }) {
  const [filter, setFilter] = useState('Default');
  const navigate = useNavigate();

  return (
    <div className="all-connections-wrapper min-vh-100">
      
      {/* --- Header with Back Navigation --- */}
      <div className="header-nav px-4 pt-4 pb-3">
        <div 
          className="d-flex align-items-center gap-2 back-button-area" 
          onClick={onBack} 
          style={{ cursor: 'pointer' }}
        >
          {/* Simple Chevron Icon */}
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
          <h4 className="page-header-title m-0">Friends</h4>
        </div>
      </div>

      {/* --- Filter & Title Bar --- */}
      <div className="px-3 mb-3 d-flex justify-content-between align-items-center">
        <h5 className="section-title m-0">Your Connections</h5>
        
        {/* Custom Filter Dropdown */}
        <div className="custom-select-wrapper">
          <select 
            className="form-select custom-filter-select" 
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="Default">Default</option>
            <option value="Recent">Recent</option>
            <option value="Unread">Unread</option>
          </select>
        </div>
      </div>

      {/* --- Scrollable List --- */}
      <div className="connections-list-container px-3 pb-4">
        <div className="d-flex flex-column gap-2">
          {allConnectionsData.map((friend) => (
            <div key={friend.id} className="connection-card p-3 d-flex align-items-center justify-content-between">
              
              {/* Left Side: Avatar + Info */}
              <div className="d-flex align-items-center gap-3">
                <img 
                  src={friend.img} 
                  alt={friend.name} 
                  className="avatar-img rounded-circle" 
                  onClick={() => navigate(`/user/profile/${friend.id}`)}
                  style={{ cursor: 'pointer' }}
                />
                
                <div className="connection-info">
                  <h6 className="friend-name m-0">{friend.name}</h6>
                  <p className={`friend-message m-0 ${friend.unread > 0 ? 'text-white' : 'text-muted'}`}>
                    {friend.message}
                  </p>
                </div>
              </div>

              {/* Right Side: Status + Badge */}
              <div className="d-flex align-items-center gap-2">
                <span className="status-text">Online</span>
                {friend.unread > 0 && (
                  <span className="badge-count d-flex align-items-center justify-content-center">
                    {friend.unread}
                  </span>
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
  );
}