import { useState, useEffect } from 'react';
import Header from '../components/Header'
import ProfileCompletion from '../components/ProfileCompletion'
import TabbingComponent from '../components/TabbingComponent'
import { useAuth } from '../components/useAuth';
import FeedbackForm from '../components/FeedbackForm';
// import api from '../api'; userId

function Home() {
  const [profileProgress, setProfileProgress] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const { profileStatus, userId } = useAuth();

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

  // Reload the page if it's stuck loading for more than 60 seconds.
  // This can happen if the user minimizes the browser/tab, which can throttle JS execution,
  // or if there's an issue fetching the initial auth status.
  useEffect(() => {
    let reloadTimeout;

    if (profileProgress === null) {
      // If data is not yet loaded, set a timeout.
      reloadTimeout = setTimeout(() => {
        console.warn("App has been loading for over 60 seconds. Reloading page.");
        window.location.reload();
      }, 60000); // 60 seconds
    }

    // The cleanup function will clear the timeout if the data loads successfully
    // or if the component unmounts.
    return () => {
      clearTimeout(reloadTimeout);
    };
  }, [profileProgress]);

  // Effect to prevent background scrolling when the feedback modal is open
  useEffect(() => {
    if (showFeedback) {
      const originalStyle = window.getComputedStyle(document.body).overflow;
      document.body.style.overflow = 'hidden';
      
      // Cleanup function to restore scrolling when the modal is closed or the component unmounts
      return () => {
        document.body.style.overflow = originalStyle;
      };
    }
  }, [showFeedback]);

  return (
    <>
      <Header />
      
      <ProfileCompletion progress={profileProgress} />

      {/* <div className="d-flex justify-content-between align-items-center px-3 mt-3">
        <h5 className="m-0 fw-bold" style={{ color: '#e0e0e0' }}>Story Mode</h5>
        <button 
          className="btn btn-sm btn-outline-secondary rounded-pill px-3" 
          style={{ fontSize: '0.75rem' }}
          onClick={() => setShowFeedback(true)}
        >
          Feedback
        </button>
      </div> */}

      {/* <CardList /> */}
      <TabbingComponent />

      {showFeedback && (
        <div className="position-fixed top-0 start-0 end-0 bottom-0 d-flex justify-content-center align-items-start p-1 overflow-auto" style={{backgroundColor: 'rgba(0,0,0,0.8)', zIndex: 1050}}>
          <FeedbackForm 
            userId={userId} 
            onClose={() => setShowFeedback(false)} 
          />
        </div>
        
      )}
      {/* Used for extra spacing at the bottom on mobile so that the nav bar doesn't cover content */}
            <div 
            className='d-flex d-md-none'
            style={{paddingTop: '50px'}}
            >
            </div>
    </>
  )
}

export default Home
