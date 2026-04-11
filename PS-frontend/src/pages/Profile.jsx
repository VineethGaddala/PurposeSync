import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import '../styles/Profile.css';
import api from '../api';
import ProfileCompletion from '../components/ProfileCompletion';
import { Container, Form } from 'react-bootstrap';
import { useAuth } from '../components/useAuth';
import DefaultAvatar from '../assets/icons/avatar_3.svg';
import { useNotifications } from '../context/NotificationsContext';
import NotificationHelpModal from '../components/NotificationHelpModal';
import { FaEdit, FaCog, FaUserCog } from 'react-icons/fa';

const ProfileSkeleton = () => (
  <div className="min-vh-90 text-white">
    <div className="container pb-3" style={{ maxWidth: '420px' }}>
      <main className="px-2 skeleton-profile">
        {/* UserDetails Skeleton */}
        <div className="row justify-content-center align-items-center" id='user_details'>
          <div className="col-12 text-start my-1 mb-3">
            {/* This mimics the menu button on the top right for the owner's view */}
            <div className='d-flex justify-content-end align-items-center' style={{ height: '28px' }}>
              <div className="skeleton" style={{ width: '28px', height: '28px', borderRadius: '4px' }}></div>
            </div>
          </div>
          <div className='col-12 d-flex justify-content-center align-items-center row my-0'>
            <div className='col-4 p-0'>
              <div className="skeleton" style={{ width: '100%', paddingTop: '100%', borderRadius: '50%' }}></div>
            </div>
            <div className="col-8 text-start pb-0 ps-4 d-flex flex-column gap-2">
              <div className="skeleton" style={{ width: '80%', height: '24px', borderRadius: '4px' }}></div>
              <div className="skeleton" style={{ width: '60%', height: '16px', borderRadius: '4px' }}></div>
              <div className="skeleton" style={{ width: '50%', height: '16px', borderRadius: '4px' }}></div>
            </div>
          </div>
          <div className="col-12 text-start mt-3">
            <div className="skeleton" style={{ height: '12px', borderRadius: '4px' }}></div>
            <div className="skeleton mt-1" style={{ height: '12px', width: '80%', borderRadius: '4px' }}></div>
          </div>
          <div className="skeleton mt-3" style={{ height: '40px', borderRadius: '8px' }}></div>
        </div>

        {/* Tabs Skeleton */}
        <div className="mt-4 mb-3 pt-3 d-flex gap-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <div className="skeleton" style={{ width: '80px', height: '30px', borderRadius: '4px' }}></div>
          <div className="skeleton" style={{ width: '80px', height: '30px', borderRadius: '4px' }}></div>
        </div>

        {/* Traits Skeleton */}
        <section>
          {[1, 2].map(i => (
            <div className="mb-4" key={i}>
              <div className="skeleton mb-3" style={{ width: '120px', height: '20px', borderRadius: '4px' }}></div>
              <div className="d-flex gap-2" style={{ overflowX: 'auto', scrollbarWidth: 'none' }}>
                <div className="skeleton" style={{ width: '100px', height: '30px', borderRadius: '15px', flexShrink: 0 }}></div>
                <div className="skeleton" style={{ width: '120px', height: '30px', borderRadius: '15px', flexShrink: 0 }}></div>
                <div className="skeleton" style={{ width: '90px', height: '30px', borderRadius: '15px', flexShrink: 0 }}></div>
              </div>
            </div>
          ))}
        </section>
      </main>
    </div>
  </div>
);

export default function App() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [userProfile, setUserProfile] = useState(null);
  const [tags, setTags] = useState(null);
  const [activeTab, setActiveTab] = useState('traits');
  const [scores, setScores] = useState();
  const [profileProgress, setProfileProgress] = useState(null);
  const [isLoading, setIsLoading] = useState(true); // New state for loading status
  
  // --- NEW STATES FOR EDITING ---
  const [showEditModal, setShowEditModal] = useState(false);
  // Added 'username' to the initial state structure
  const [editForm, setEditForm] = useState({ fullname: '', username: '', occupation: '', bio: '' });
  const [isSaving, setIsSaving] = useState(false);
  const [isUsernameLocked, setIsUsernameLocked] = useState(false);
  const [usernameAvailableDate, setUsernameAvailableDate] = useState(null);
  const [showTagInfoModal, setShowTagInfoModal] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showNotificationHelp, setShowNotificationHelp] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [isRegenerating, setIsRegenerating] = useState(false); // For tag regeneration
  const { userId: currentUserId, profileStatus } = useAuth();  
  const { pushPermissionStatus, subscribeToPush, unsubscribeFromPush, isPushSubscribed } = useNotifications();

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
    fetchProfileData();
  }, [userId, profileStatus]);

  useEffect(() => {
  }, [scores]);


  const fetchProfileData = async () => {
    setIsLoading(true); // Set loading to true before fetching
    try {
      const url = userId ? `/user/getProfile/${userId}` : '/user/getProfile';
      const response = await api.get(url);

      // Normalize the profile data structure immediately
      const profileData = userId ? response.data.profile : response.data;

      const connection_status = userId ? response.data.connection_status : null;

      const getScores = userId ? response.data.scores : null;
      setScores(getScores);

      if (!profileData) {
        console.error("Profile data not found in API response");
        return;
      }

      // Helper function to process tag objects into an array of {name, category}
      const processTags = (tagObject) => {
        if (!tagObject || typeof tagObject !== 'object') {
          return [];
        }
        const result = [];
        for (const category in tagObject) {
          if (Array.isArray(tagObject[category])) {
            tagObject[category].forEach(tag => {
              result.push({ name: tag.name, category: tag.subdivision });
            });
          }
        }
        return result;
      };
      
      // Set Tags
      setTags({
        strength_tags: processTags(profileData.strength_tags),
        weakness_tags: processTags(profileData.weakness_tags),
        learning_tags: processTags(profileData.learning_tags),
        work_tags: processTags(profileData.work_tags),
        connection_tags: processTags(profileData.connection_tags),
      });

      console.log('Raw tags data::', tags);

      // Set Profile Status
      const data = {
        id: profileData.userid,
        img: profileData.avatar_url || DefaultAvatar,
        name: profileData.fullname || 'User',
        userName: profileData.username || 'user',
        occupation: profileData.occupation || 'Student',
        description: profileData.bio ||  '',
        connections: profileData.connections_count || 0,
        connection_status: connection_status,
        header_tags: profileData.header_tags || []

      };
      setUserProfile(data);
      
      // Pre-fill edit form
      setEditForm({
        fullname: data.name,
        username: data.userName, // Load existing username
        occupation: data.occupation,
        bio: data.description
      });

      // Check for username cooldown on initial load
      if (profileData.updated_at) {
        const lastUpdated = new Date(profileData.updated_at);
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        if (lastUpdated > thirtyDaysAgo) {
            const availableDate = new Date(lastUpdated);
            availableDate.setDate(availableDate.getDate() + 30);
            
            setIsUsernameLocked(true);
            setUsernameAvailableDate(availableDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }));
        }
      }

    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setIsLoading(false); // Set loading to false after fetch completes (success or error)
    }
  };

  const handleRegenerateTags = async () => {
    setIsRegenerating(true);
    try {
      await api.post('/user/regenerate-tags');
      // After regenerating, we need to fetch the profile data again to show the new tags.
      await fetchProfileData();
      alert('Tags have been successfully updated!');
    } catch (error) {
      console.error('Error regenerating tags:', error);
      alert(error.response?.data?.message || 'Failed to update tags. Please try again.');
    } finally {
      setIsRegenerating(false);
    }
  };

  // --- HANDLERS ---
  const handleEditClick = () => {
    // Reset form to current data before opening
    if (userProfile) {
      setEditForm({
        fullname: userProfile.name,
        username: userProfile.userName, // Ensure username is synced on open
        occupation: userProfile.occupation,
        bio: userProfile.description
      });
    }
    setShowEditModal(true);
  };

  const handleCloseEditModal = () => {
    setShowEditModal(false);
    setAvatarFile(null);
    setAvatarPreview(null);
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      // Create a preview URL
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleInputChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleConnect = async (targetUserId) => {
    try {
      await api.post('/user/connect', { recipientId: targetUserId });
      // Update the profile state to reflect the new connection status
      setUserProfile(prevProfile => ({
        ...prevProfile,
        connection_status: 'pending'
      }));
    } catch (error) {
      console.error('Failed to send connection request', error);
      alert(error.response?.data?.message || "Could not send request.");
    }
  };

  const handleSaveProfile = async () => {
    if (editForm.bio.length > 200) {
      alert('Your bio cannot exceed 200 characters.');
      return;
    }

    // Basic client-side check to see if username actually changed
    const isUsernameChanged = editForm.username !== userProfile.userName;

    setIsSaving(true);
    try {
      const formData = new FormData();
      
      // 1. Append Text Data
      formData.append('fullname', editForm.fullname);
      formData.append('username', editForm.username);
      formData.append('occupation', editForm.occupation);
      formData.append('bio', editForm.bio);

      // 2. Append File (Only if user selected a new one)
      if (avatarFile) {
          formData.append('avatar', avatarFile);
      }

      // 3. Send ONE request
      const res = await api.post('/user/updateProfile', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
      });

      // Update local state immediately for snappy UI
      setUserProfile(prev => ({
        ...prev,
        name: res.data.fullname,
        userName: res.data.username,
        occupation: res.data.occupation,
        description: res.data.bio,
        img: res.data.avatar_url || prev.img
      }));
      
      handleCloseEditModal();
      
      // Check for and display bonus credit notification from the backend.
      if (res.data.bonus_awarded && res.data.bonus_awarded > 0) {
        // The backend handles the logic for awarding a bonus on the first profile picture upload.
        alert(`Congratulations! You've earned ${res.data.bonus_awarded} bonus credit for completing your profile!`);
      }

      if (isUsernameChanged) {
        // Optional: Success message specific to username
        // alert("Profile updated! Note: Username change cooldown is now active.");
      }

    } catch (error) {
      console.error("Failed to update profile", error);
      const errorData = error.response?.data;
      const errorMsg = errorData?.message || "Failed to save changes.";
      alert(errorMsg); 

      // Handle username cooldown error specifically to update UI
      if (errorData && errorData.availableOn) {
          setIsUsernameLocked(true);
          const availableDate = new Date(errorData.availableOn);
          setUsernameAvailableDate(availableDate.toLocaleDateString('en-US', {
              year: 'numeric', month: 'long', day: 'numeric' 
          }));
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    navigate('/');
  };

  const handleToggleNotifications = () => {
    if (isPushSubscribed) {
      unsubscribeFromPush();
    } else {
      subscribeToPush();
    }
  };

  // Helper function to process and sort tags based on a priority order
  const processAndSortTags = (tagArray) => {
    const priorityOrder = {
      'Core Pillar': 1,
      'Stable Foundation': 2,
      'Shadow Power': 3,
      'Blind Spot': 4,
    };

    const mappedTags = (tagArray || []).map(tag => ({
      name: tag.name.replace(/_/g, ' '),
      category: tag.category
    }));

    return mappedTags.sort((a, b) => {
      const priorityA = priorityOrder[a.category] || 5; // Lower number = higher priority
      const priorityB = priorityOrder[b.category] || 5;
      return priorityA - priorityB;
    });
  };

  const personalityTraits = tags ? [
    {
      category: 'Strengths',
      traits: processAndSortTags(tags.strength_tags)
    },
    {
      category: 'Work Nature',
      traits: processAndSortTags(tags.work_tags)
    },
    {
      category: 'Learning Style',
      traits: processAndSortTags(tags.learning_tags)
    },
    {
      category: 'Connection Style',
      traits: processAndSortTags(tags.connection_tags)
    },
    ...(userProfile && currentUserId && String(userProfile.id) === String(currentUserId) ? [{
      category: 'Weaknesses',
      traits: processAndSortTags(tags.weakness_tags)
    }] : []),
  ] : [];

  console.log('Processed personality traits for rendering:', personalityTraits);

  const areTagsEmpty = tags &&
    tags.strength_tags.length === 0 &&
    tags.weakness_tags.length === 0 &&
    tags.learning_tags.length === 0 &&
    tags.work_tags.length === 0;

  const isOwner = userProfile && String(currentUserId) === String(userProfile.id);

  // Character count for bio in edit modal
  const bioCharCount = editForm.bio.length;
  const isBioTooLong = bioCharCount > 200;

  // If the userId from the URL doesn't match the one in our state, the data is stale.
  // This derived state ensures the loader is shown immediately on navigation,
  // preventing a flash of old content.
  const isDataStale = userProfile && (
    (userId && String(userProfile.id) !== String(userId)) ||
    (!userId && String(userProfile.id) !== String(currentUserId))
  );
  const showLoader = isLoading || isDataStale;

  return (
    <div> 
      <Header /> 
      {profileStatus === 'Basic' ? (
        <Container className="d-flex flex-column align-items-center justify-content-center" >
          <ProfileCompletion progress={profileProgress} />
          <div className="text-center mt- p-4 rounded shadow-sm" style={{  maxWidth: '350px', minHeight:'51vh' }}>
            <h5 className="mt-2 mb-3 fw-bold">Your Profile</h5>
            <p className="mb-0 text-secondary">
              Complete your profile generation to view your full profile and traits.
            </p>
          </div>
        </Container>
      ) : showLoader ? (
        <ProfileSkeleton />
      ) : (
        <>
          <div className="min-vh-90 text-white ">
            <div className="container  pb-3" style={{ maxWidth: '430px'}}>
              
              <main className=" ">
                {userProfile && (
                  <UserDetails 
                    userProfile={userProfile}
                    isOwner={isOwner}
                    scores={scores}
                    onEdit={handleEditClick} 
                    onConnect={handleConnect}
                    onMenuClick={() => setShowLogoutModal(true)}
                  />
                )}

                <div className="mt-4 mb-3 pt-3 d-flex justify-content-between align-items-center" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                  <div className="d-flex gap-4">
                    <h3 
                      className={`fs-4 mb-0 pb-2 ${activeTab === 'traits' ? 'text-white' : 'text-white-50'}`} 
                      onClick={() => setActiveTab('traits')}
                      style={{ fontFamily: 'Poppins, sans-serif', fontWeight: '600', cursor: 'pointer', borderBottom: activeTab === 'traits' ? '3px solid #9b8cf7' : '3px solid transparent' }}
                    >
                      Traits
                    </h3>
                    <h3 
                      className={`fs-4 mb-0 pb-2 ${activeTab === 'posts' ? 'text-white' : 'text-white-50'}`} 
                      onClick={() => setActiveTab('posts')}
                      style={{ fontFamily: 'Poppins, sans-serif', fontWeight: '600', cursor: 'pointer', borderBottom: activeTab === 'posts' ? '3px solid #9b8cf7' : '3px solid transparent' }}
                    >
                      Posts
                    </h3>
                  </div>
                  <button 
                    className="btn btn-sm btn-outline-secondary rounded-circle d-flex justify-content-center align-items-center" 
                    onClick={() => setShowTagInfoModal(true)}
                    style={{ width: '24px', height: '24px', padding: 0, fontSize: '0.8rem' }}
                    aria-label="About trait colors"
                  >
                    ?
                  </button>
                </div>

                {activeTab === 'traits' ? (
                  <section>
                    {areTagsEmpty && isOwner ? (
                      <div className="text-center py-5">
                        <p className="text-white-50">Your traits could not be loaded or are not generated yet.</p>
                        <button 
                          className="btn btn-primary" 
                          onClick={handleRegenerateTags}
                          disabled={isRegenerating}
                          style={{ backgroundColor: '#7f6edc', border: 'none' }}
                        >
                          {isRegenerating ? 'Updating...' : 'Update Tags'}
                        </button>
                      </div>
                    ) : (
                      personalityTraits.map((categoryData) => (
                        categoryData.traits.length > 0 && (
                          <TraitCategory 
                            key={categoryData.category}
                            category={categoryData.category}
                            traits={categoryData.traits}
                          />
                        )
                      ))
                    )}
                  </section>
                ) : (
                  <section className="text-center py-5">
                    <p className="text-white-50">
                      No posts yet. 
                      <br />
                      (Posts will acts as the proofs for validating your role's expertise.)
                    </p>
                  </section>
                )}
              </main>

              {/* Used for extra spacing at the bottom on mobile so that the nav bar doesn't cover content */}
              <div 
              className='d-flex d-md-none'
              style={{paddingTop: '50px'}}
              >
              </div>

            </div>
          </div>

          {/* --- EDIT MODAL --- */}
          {showEditModal && (
            <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.8)' }}>
              <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content" style={{ backgroundColor: '#1E1E2E', color: 'white', border: '1px solid #3a3a5a' }}>
                  <div className="modal-header border-bottom-0">
                    <h5 className="modal-title">Edit Profile</h5>
                    <button type="button" className="btn-close btn-close-white" onClick={handleCloseEditModal}></button>
                  </div>
                  <div className="modal-body">
                    <form>
                      <div className="mb-3 text-center">
                        <img 
                          src={avatarPreview || (userProfile && userProfile.img)} 
                          alt="Avatar Preview" 
                          className="rounded-circle mb-2" 
                          style={{ width: '100px', height: '100px', objectFit: 'cover', border: '2px solid #3a3a5a' }}
                        />
                        <div>
                          <label htmlFor="avatarInput" className="btn btn-sm btn-outline-light">
                            Change Photo
                          </label>
                          <input 
                            id="avatarInput"
                            type="file" 
                            className="d-none"
                            accept="image/png, image/jpeg, image/jpg"
                            onChange={handleAvatarChange}
                          />
                        </div>
                      </div>

                      <div className="mb-3">
                        <label className="form-label text-white-50 small">Full Name</label>
                        <input 
                          type="text" 
                          className="form-control bg-dark text-white border-secondary" 
                          name="fullname"
                          value={editForm.fullname}
                          onChange={handleInputChange}
                        />
                      </div>
                      {/* --- NEW USERNAME INPUT --- */}
                      <div className="mb-3">
                        <label className="form-label text-white-50 small">Username</label>
                        <input 
                          type="text" 
                          className="form-control bg-dark text-white border-secondary" 
                          name="username"
                          value={editForm.username}
                          onChange={handleInputChange}
                          disabled={isUsernameLocked}
                        />
                        <div className="form-text small" style={{fontSize: '0.75rem'}}>
                          <i className="bi bi-info-circle me-1"></i>
                          {isUsernameLocked 
                            ? <span className="text-danger">
                                You can change your username again on {usernameAvailableDate}.
                              </span>
                            : <span className="text-warning">
                                Note: Username can only be changed once every 30 days.
                              </span>
                          }
                        </div>
                      </div>

                      <div className="mb-3">
                        <label className="form-label text-white-50 small">Role(Occupation)</label>
                        <input 
                          type="text" 
                          className="form-control bg-dark text-white border-secondary" 
                          name="occupation"
                          value={editForm.occupation}
                          onChange={handleInputChange}
                        />
                      </div>
                      <div className="mb-3">
                        <label className="form-label text-white-50 small">Bio</label>
                        <textarea 
                          className={`form-control bg-dark text-white border-secondary ${isBioTooLong ? 'is-invalid' : ''}`}
                          rows="3"
                          name="bio"
                          value={editForm.bio}
                          onChange={handleInputChange}
                          maxLength="200"
                        ></textarea>
                        <div className={`form-text text-end small ${isBioTooLong ? 'text-danger' : 'text-white-50'}`}>
                          {bioCharCount} / 200
                        </div>
                      </div>
                    </form>
                  </div>
                  <div className="modal-footer border-top-0">
                    <button type="button" className="btn btn-outline-secondary btn-sm" onClick={handleCloseEditModal}>Cancel</button>
                    <button 
                      type="button" 
                      className="btn btn-primary btn-sm" 
                      style={{ backgroundColor: '#7f6edc', border: 'none' }}
                      onClick={handleSaveProfile}
                      disabled={isSaving}
                    >
                      {isSaving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* --- LOGOUT MODAL (Offcanvas) --- */}
          {showLogoutModal && (
            <>
              <div className="offcanvas-backdrop fade show" onClick={() => setShowLogoutModal(false)}></div>
              <div 
                className="offcanvas offcanvas-end show" 
                tabIndex="-1" 
                style={{ visibility: 'visible', width: '250px', backgroundColor: '#1E1E2E', color: 'white', borderLeft: '1px solid #3a3a5a' }}
              >
                <div className="offcanvas-header border-bottom-0">
                  <h5 className="modal-title">Menu</h5>
                  <button type="button" className="btn-close btn-close-white" onClick={() => setShowLogoutModal(false)}></button>
                </div>
                <div className="offcanvas-body">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <label htmlFor="notification-toggle" className="form-check-label mb-0">
                      Real-time notifications
                    </label>
                    <Form.Check 
                      type="switch"
                      id="notification-toggle"
                      checked={isPushSubscribed}
                      disabled={pushPermissionStatus === 'denied'}
                      onChange={handleToggleNotifications}
                      label=""
                    />
                  </div>
                  {pushPermissionStatus === 'denied' && (
                    <div className="text-start w-100" style={{ marginTop: '-0.5rem' }}>
                      <p className="small text-muted mb-1" style={{fontSize: '0.75rem'}}>
                        Notifications are blocked.
                      </p>
                      <button className="btn btn-link btn-sm p-0 text-decoration-none" style={{fontSize: '0.75rem'}} onClick={() => setShowNotificationHelp(true)}>
                        How to re-enable?
                      </button>
                    </div>
                  )}
                  <button className="btn btn-danger w-100 mt-4" onClick={handleLogout}>
                    Logout
                  </button>
                </div>
              </div>
            </>
          )}

          {/* --- NOTIFICATION HELP MODAL --- */}
          <NotificationHelpModal 
            show={showNotificationHelp} 
            onHide={() => setShowNotificationHelp(false)} 
          />
        </>
      )}

      {/* --- TAG INFO MODAL --- */}
      {/* {showTagInfoModal && (
        <div className="modal fade show d-block mx-0 px-0" style={{ backgroundColor: 'rgba(0,0,0,0.8)', width:'100%' }}>
          <div className="modal-dialog m-0 px-1" style={{ position: 'fixed', bottom: 0, left:0, right: 0, width: '100%', }}>
            <div className="modal-content" style={{ backgroundColor: '#1E1E2E', color: 'white', border: '1px solid #3a3a5a', borderRadius:'12px' }}>
              <div className="modal-header border-bottom-0">
                <h5 className="modal-title">Trait Colors</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowTagInfoModal(false)}></button>
              </div>
              <div className="modal-body">
                <p>The colors of the traits indicate their nature:</p>
                <ul className="list-unstyled">
                  <li className="d-flex align-items-center mb-2">
                    <div style={{ minWidth: '15px', height: '15px', backgroundColor: 'rgba(192, 182, 255, 1)', borderRadius: '50px', marginRight: '10px' }}></div>
                    <span><strong> Core Pillar:</strong> Your primary strengths.</span>
                  </li>
                  <li className="d-flex align-items-center mb-2">
                    <div style={{ minWidth: '15px', height: '15px', backgroundColor: 'rgba(225, 225, 225, 1)', borderRadius: '50px', marginRight: '10px' }}></div>
                    <span><strong>Stable Energies:</strong> Consistent traits in work, learning, and connections.</span>
                  </li>
                  
                  <li className="d-flex align-items-center mb-2">
                    <div  style={{ minWidth: '15px', height: '15px', backgroundColor: 'rgba(140, 211, 247,  1)', borderRadius: '50px', marginRight: '10px' }}></div>
                    <span><strong>Shadow Traits:</strong> power which creates a crisis/friction for you.</span>
                  </li>
                  <li className="d-flex align-items-center">
                    <div style={{ minWidth: '15px', height: '15px', backgroundColor: 'rgba(248, 113, 113, 1)', borderRadius: '50px', marginRight: '10px' }}></div>
                    <span><strong>Blind Spot:</strong> Areas for awareness and growth.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )} */}
    </div>
  );
}


// ... Rest of UserDetails, TraitItem, TraitCategory remains unchanged ...
// Included here for completeness if needed by the runtime, but implementation logic is untouched.
const UserDetails = ({ userProfile, isOwner, scores, onEdit, onConnect, onMenuClick }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const isLongDescription = userProfile.description && userProfile.description.length > 100;

  return (
    <div className="row justify-content-center align-items-center" id='user_details'>
      <div className='col-12 d-flex justify-content-center align-items-center row mt-3'>
        <div className='col-4 p-0 '>
          <div >
            <img
              src={userProfile.img}
              alt="Profile"
              style={{ width: '100%', height:'100%', borderRadius: '50%' }}
            />
          </div>
        </div>
        <div className="col-8 text-start pb-0  " id=''>
          <span className="" id='user-name'>{userProfile.name}</span> <br />
          {/* <p id='user-username' className='p-0 m-0'>( {userProfile.userName} )</p> */}
          <p id='user-occupation' className='p-0 m-0' style={{opacity:'70%'}}><span >Role:</span> {userProfile.occupation} </p>
          <p id='user-occupation' className='p-0 m-0' style={{opacity:'70%'}}><span >Phase:</span> {userProfile.header_tags.current_life_phase_tag} </p> 
          
          <div className='row p-0 m-0'>
            <p className=" col-9 p-0 m-0" id='user-connections' style={{opacity: '70%'}}> 
              Connections: {userProfile.connections}
            </p>
          </div>
          
            <div className="row p-0 m-0" id='' >
            {scores && (
                <div className='col-12 row p-0 m-0'>
                  {scores.resonance >= scores.harmony ? (
                    < div className='col-12 row p-0 m-0'>
                      <p  className='user-sync-score col-5 p-0 m-0 text-start'>
                        Echo: <span className='sync-score-numbers '>{scores?.resonance || '0'}%</span>
                      </p>
                      <p className='user-sync-score col-7 p-0  m-0'>
                        Harmony: <span className='sync-score-numbers'>{scores?.harmony || '0'}%</span>
                      </p>
                    </div>
                  ) : (
                    < div className='col-12 row'>
                      <p className='user-sync-score col-7 p-0 m-0 text-start'>Harmony: <span className='sync-score-numbers'>{scores?.harmony || '0'}% </span></p>
                      <p className='user-sync-score col-5 p-0  m-0'>Echo: <span className='sync-score-numbers'>{scores?.resonance || '0'}%</span></p>
                    </div>
                  )}
                </div>
              )}
            </div>
        </div>
      </div>
      
      <div className="col-12 text-start mt-3" id=''>
        <p 
          className={`small px-2 mb-0 ${!isExpanded ? 'bio-clamped' : ''}`} 
          id='user-description' 
          onClick={() => setIsExpanded(!isExpanded)}
          style={{
            opacity: '80%', 
            transition: 'all 0.3s ease',
            cursor: 'pointer'
          }}
        >
          {userProfile.description}
          {!isExpanded && isLongDescription && <span style={{color: '#9b8cf7'}}> ...more</span>}
        </p>
      </div>
      {isOwner ? (
        <div className='d-flex align-items-center justify-content-center gap-2 m-0 mt-3 p-0 px-1'>
          <button 
            className="user_details-btn fw-semibold shadow-sm" 
            id=''
            onClick={onEdit}
          >
            Update
          </button>

          <button 
          className='btn'
            onClick={onMenuClick} 
            style={{ cursor: 'pointer', fontSize: '1.2rem', padding: '0 0.5rem', backgroundColor: 'transparent', border: '1px solid #7f6edc', width: '30%', height: '40px'}}
          >
            <FaUserCog />
          </button>
        </div>
      ) : userProfile.connection_status === 'accepted' ? (
        <div className='d-flex align-items-center justify-content-center gap-2 m-0 p-0 px-1 '>
          <button className="user_details-btn mt-2 fw-semibold shadow-sm" style={{width: '98%'}} onClick={() => navigate(`/user/chat/${userProfile.id}`)}  >
            Chat
          </button>
        </div>
      ) : userProfile.connection_status === 'pending' ? (
        <div className='d-flex align-items-center justify-content-center gap-2 m-0 mt-3 p-0 px-1'>
          <button className="user_details-btn mt-2 fw-semibold shadow-sm mx-1" id='' disabled>
            Requested
          </button>
        </div>
      ) : (
        <div className='d-flex align-items-center justify-content-center gap-2 m-0 mt-3 p-0 px-1'>
          <button className="user_details-btn mt-2 fw-semibold shadow-sm mx-1" id='' onClick={() => onConnect(userProfile.id)}>
            Connect
          </button>
      </div>
        )}
    </div>
  );
};

const TraitItem = ({ name, category }) => {
  let traitStyle = {};

  switch (category) {
    // case 'Core Pillar':
    //   traitStyle = {
    //     borderColor: 'rgba(255, 255, 255, 0.7)', // purple-500 with opacity
    //     color: 'rgba(255, 255, 255, 1)', // purple-300
    //     // borderColor: 'rgba(253, 147, 90, 0.7)', // orange-600 with opacity
    //     // color: 'rgba(251, 146, 60, 1)', // orange-400
    //     backgroundColor: 'rgba(255, 247, 237, 0.1)', // orange-50 with opacity
    //     borderWidth: '1px',
    //     borderStyle: 'solid'
    //   };
    //   break;
    // case 'Blind Spot':
    //   traitStyle = {
    //     borderColor: 'rgba(220, 53, 69, 0.7)', // red-600 with opacity
    //     color: 'rgba(248, 113, 113, 1)', // red-400
    //     backgroundColor: 'rgba(255, 237, 237, 0.1)', // red-50 with opacity
    //     borderWidth: '1px',
    //     borderStyle: 'solid'
    //   };
    //   break;
    // case 'Stable Foundation':
    //   traitStyle = {
    //     borderColor: 'rgba(155, 140, 247, 0.7)', // purple-500 with opacity
    //     color: 'rgba(192, 182, 255, 1)', // purple-300
    //     backgroundColor: 'rgba(245, 243, 255, 0.1)', // purple-50 with opacity
    //     borderWidth: '1px',
    //     borderStyle: 'solid'
    //   };
    //   break;
    // case 'Shadow Power':
    //   traitStyle = {
    //     borderColor: 'rgba(140, 211, 247, 0.7)', // purple-500 with opacity
    //     color: 'rgba(140, 211, 247,  1)', // purple-300
    //     backgroundColor: 'rgba(245, 243, 255, 0.1)', // purple-50 with opacity
    //     borderWidth: '1px',
    //     borderStyle: 'solid'
    //   };
    //   break;
    default:
      traitStyle = {}; // Default style for other categories
  }

  return (
    <div className="d-flex align-items-center justify-content-start ">
      <span className="traitText d-flex" style={traitStyle}>{name}</span>
    </div>
  );
};

const TraitCategory = ({ category, traits }) => (
  <div className="mb-4">
    <div className='d-flex justify-content-between align-items-center '>
      <h6 className=" mb-3 TraitSection d-flex align-items-center">
        <i>{category}</i>
        {/* <span className="ms-2 text-white-50 small fw-normal">({traits.length})</span> */}
      </h6>
    </div>
    <div 
      className="d-flex gap-2" 
      style={{ 
        overflowX: 'auto',
        scrollbarWidth: 'none'
      }}>
      {traits.map((trait, index) => (
        <div key={`${trait.name}-${index}`} style={{ flex: '0 0 auto' }}>
          <TraitItem name={trait.name} category={trait.category} />
        </div>
      ))}
    </div>
  </div>
);