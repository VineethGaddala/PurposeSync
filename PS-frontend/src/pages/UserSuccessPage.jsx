import React, { useEffect, useState, useRef } from 'react';
import '../styles/UserSuccessPage.css'; // Custom styles and animations
import { useNavigate } from 'react-router-dom';
import api from '../api';




/**
 * SuccessPage Component
 *
 * Displays a success message with an animated checkmark and a "Done" button.
 * It maintains strict visual consistency with the Login and SignUp components
 * (dark theme, rounded corners, specific color palette).
 *
 * @param {function} onDone - Callback function when the "Done" button is clicked.
 */
export default function SuccessPage() {
    const [countdown, setCountdown] = useState(60);
    const [status, setStatus] = useState('generating'); // 'generating', 'success', 'error'
    const hasCalledApi = useRef(false);
    const navigateTo = useNavigate(); // Renamed to avoid conflict
    const timerId = useRef(null); // To hold timer ID

    const callApis = async () => {
        setStatus('generating');
        try {
            const astroAPI = await api.post('/user/astrology');
            console.log('astrology api result:', astroAPI)
            console.log('free astrology api called');
            const res = await api.put('/auth/complete-profile');

            if (res.status === 200 && res.data.token) {
                localStorage.setItem('token', res.data.token);
            }

            setStatus('success');
        } catch (error) {
            console.error(`Error calling astrology API`, error);
            setStatus('error');
        }
    };

    useEffect(() => {
        if (!hasCalledApi.current) {
            callApis();
            hasCalledApi.current = true;
        }
    }, []);

    // This effect manages the countdown timer and triggers navigation on success
    useEffect(() => {
        if (status === 'generating' && countdown > 0) {
            // Start the timer when generating
            timerId.current = setTimeout(() => setCountdown(countdown - 1), 1000);
        } else if (status === 'success') {
            navigateTo('/user/reportGeneration'); // Auto-navigate to report generation on success
            clearTimeout(timerId.current);
            
        } else if (status === 'error') { // Stop timer on error as well
            clearTimeout(timerId.current);
        }
        // Cleanup on unmount or when dependencies change
        return () => clearTimeout(timerId.current);
    }, [countdown, status]);

  const handleTryAgain = () => {
    setCountdown(60); // Reset countdown
    callApis();
  };



  return (
    <div className="success-container-wrapper vh-100 d-flex justify-content-center align-items-center ">
      <div className="text-center d-flex flex-column justify-content-center align-items-center mx-3">
        
        {/* Success Card with entrance animation */}
        <div className="success-card p-5 p-md-5 fade-in-up ">
          
          {/* {status !== 'error' && (
            <div className="checkmark-container mb-4">
              <svg 
                className="checkmark-svg" 
                xmlns="http://www.w3.org/2000/svg" 
                viewBox="0 0 52 52"
              >
                <circle 
                  className="checkmark-circle" 
                  cx="26" cy="26" r="25" 
                  fill="none" 
                />
                <path 
                  className="checkmark-check" 
                  fill="none" 
                  d="M14.1 27.2l7.1 7.2 16.7-16.8" 
                />
              </svg>
            </div>
          )} */}

          <h2 className="success-title mb-3">{status === 'error' ? 'Oh No!' : 'Success!'}</h2>
          
          {status === 'error' ? (
            <p className="success-message text-warning mb-4">
              A network error occurred while generating your profile. Please try again.
            </p>
          ) : (
            <p className="success-message mb-4">
              {status === 'generating' ? 'Crafting your unique astrological profile... This may take a minute.' : 'Your profile is ready!'}
            </p>
          )}

          {status === 'error' && (
            <button
              type="button"
              className="btn btn-done w-100 btn-warning"
              onClick={handleTryAgain}
            >
              Try Again
            </button>
          )}
          {status === 'generating' && (
            <button type="button" className="btn btn-done w-100 btn-primary" disabled={true}>
              Generating... ({countdown}s)
            </button>
          )}

        </div>

      </div>
    </div>
  );
}