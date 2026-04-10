import React, { useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/NotificationsPage.css';
import api from '../api';
import DefaultAvatar from '../assets/icons/avatar_3.svg';
import { useNotifications } from '../context/NotificationsContext';
import Header from '../components/Header';

// Helper to format time since a date
const timeSince = (date) => {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + "y ";
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + "mo ";
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + "d ";
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + "h ";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + "m ";
  return Math.floor(seconds) + "s ";
};

export default function NotificationsPage() {
  const { notifications, fetchNotifications, loading, error, clearNewNotificationCount } = useNotifications();
  const navigate = useNavigate();

  // On visiting the page, clear the notification badge in the header.
  useEffect(() => {
    clearNewNotificationCount();
  }, [clearNewNotificationCount]);

  const { pendingRequests, pastRequests } = useMemo(() => {
    const pending = [];
    const past = [];

    // Sort notifications by date descending to process them
    const sortedNotifications = [...notifications].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    sortedNotifications.forEach(req => {
      const requestItem = {
        id: req.requester_id,
        name: req.fullname,
        time: timeSince(req.created_at),
        img: req.avatar_url || DefaultAvatar,
        status: req.status,
      };

      if (req.status === 'pending') {
        pending.push(requestItem);
      } else {
        past.push(requestItem);
      }
    });

    return { pendingRequests: pending, pastRequests: past };
  }, [notifications]);

  // Handle Accept: Change status to 'accepted'
  const handleAccept = async (id) => {
    try {
      await api.post('/user/respond', { requesterId: id, action: 'accepted' });
      // Refetch notifications to update global state and this page
      fetchNotifications();
    } catch (error) {
      alert(error.response?.data?.message || "Could not accept request.");
    }
  };

  // Handle Reject: Change status to 'rejected' (or remove)
  const handleReject = async (id) => {
    try {
      await api.post('/user/respond', { requesterId: id, action: 'rejected' });
      // Refetch notifications to update global state and this page
      fetchNotifications();
    } catch (error) {
      alert(error.response?.data?.message || "Could not reject request.");
    }
  };

  // Handle Chat click
  const handleChat = (userId) => {
    navigate(`/user/chat/${userId}`);
  };

  return (
    <div className="notifications-container-wrapper min-vh-100">

      <Header hideTopNav={true} />
      
      {/* --- Header --- */}
      <div className="header-nav px-2 pt-4 pb-3">
        <div 
          className="d-flex align-items-center gap-2 back-button-area" 
          onClick={() => navigate(-1)} 
          style={{ cursor: 'pointer' }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
          <h4 className="page-header-title m-0">Notifications</h4>
        </div>
      </div>

      {/* --- Loading and Error States --- */}
      {loading && (
        <div className="text-center text-muted mt-5">
          <p>Loading notifications...</p>
        </div>
      )}

      {error && (
        <div className="text-center text-danger mt-5 px-4">
          <p>Could not load notifications.</p>
          <p className="small">{error.message}</p>
          <button className="btn btn-primary btn-sm mt-2" onClick={() => fetchNotifications()}>
            Try Again
          </button>
        </div>
      )}

      {/* --- Main Content (only if not loading and no error) --- */}
      {!loading && !error && (
        <>
          {/* --- Section: New Requests --- */}
          <div className="px-4 mb-3">
            <h5 className="section-title m-0">New Requests</h5>
          </div>

          <div className="notifications-list px-3 pb-2">
            <div className="d-flex flex-column gap-2" style={{width:'100%'}}>
              {pendingRequests.length > 0 ? (
                pendingRequests.map((req) => (
                  <div key={req.id} className="notification-card p-3" style={{width:'100%'}}>
                    <div className="d-flex align-items-center justify-content-between mb-2" style={{width:'100%'}}>
                      <div className="d-flex align-items-center gap-3" style={{width:'100%'}}>
                        <img src={req.img} alt={req.name} className="avatar-img rounded-circle" />
                        <div className="d-flex justify-content-between gap-3">
                          <p className="user-name m-0 " >{req.name}</p>
                          <span className="time-text d-flex align-items-center">{req.time}</span>
                        </div>
                      </div>
                    </div>
                    <div className="action-area mt-2 d-flex gap-2">
                      <button className="btn btn-accept flex-grow-1" onClick={() => handleAccept(req.id)}>Accept</button>
                      <button className="btn btn-reject flex-grow-1" onClick={() => handleReject(req.id)}>Reject</button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-center text-muted small mt-3">No new requests</p>
              )}
            </div>
          </div>

          {/* --- Section: Past Notifications --- */}
          {pastRequests.length > 0 && (
            <>
              <div className="px-4 my-3 pt-2 border-top" style={{borderColor: 'rgba(255, 255, 255, 0.1) !important'}}>
                <h5 className="section-title m-0">Past Notifications</h5>
              </div>

              <div className="notifications-list px-3 pb-4">
                <div className="d-flex flex-column gap-2" style={{width:'100%'}}>
                  {pastRequests.map((req) => (
                    <div key={req.id} className="notification-card p-3" style={{width:'100%'}}>
                      <div className="d-flex align-items-center justify-content-between mb-2" style={{width:'100%'}}>
                        <div className="d-flex align-items-center gap-3" style={{width:'100%'}}>
                          <img src={req.img} alt={req.name} className="avatar-img rounded-circle" />
                          <div className="d-flex justify-content-between gap-3">
                            <p className="user-name m-0 " >{req.name}</p>
                            <span className="time-text d-flex align-items-center">{req.time}</span>
                          </div>
                        </div>
                        {req.status === 'accepted' && <span className="badge-accepted">Connected</span>}
                        {req.status === 'rejected' && <span className="badge-rejected">Ignored</span>}
                      </div>
                      <div className="action-area mt-2 d-flex gap-2">
                        {req.status === 'accepted' && (
                          <button className="btn btn-chat flex-grow-1" onClick={() => handleChat(req.id)}>Message</button>
                        )}
                        {req.status === 'rejected' && (
                          <div className="text-center w-100 text-muted small py-2">Request declined</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Overall empty state */}
          {pendingRequests.length === 0 && pastRequests.length === 0 && (
            <p className="text-center text-muted mt-5">No notifications</p>
          )}

          {/* Used for extra spacing at the bottom on mobile so that the nav bar doesn't cover content */}
            <div 
            className='d-flex d-md-none'
            style={{paddingTop: '50px'}}
            >
            </div>
        </>
      )}
    </div>
  );
}