import React, { useState, useEffect } from 'react';
import '../styles/UserForm2.css';
import Header from '../components/Header';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faClock } from '@fortawesome/free-solid-svg-icons';
import { useNavigate, Link, redirect } from 'react-router-dom';
import api from '../api';

/**
 * Custom Confirmation Modal Component
 * Displays a warning message and a button that enables after 5 seconds.
 */
function ConfirmationModal({ show, onClose, onConfirm }) {
  const [isButtonDisabled, setIsButtonDisabled] = useState(true);
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (show) {
      // Reset state when modal opens
      setIsButtonDisabled(true);
      setCountdown(5);

      const intervalId = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(intervalId);
            setIsButtonDisabled(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(intervalId);
    }
  }, [show]);

  if (!show) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content-custom text-center p-4">
        <h4 className="mb-3 text-warning">⚠️ Important Notice</h4>
        <p className="mb-4">
          Time of Birth is crucial for generating accurate insights.
          Please ensure it is as precise as possible.
        </p>
        
        <div className="d-flex justify-content-center gap-3">
          <button 
            type="button" 
            className="btn btn-secondary" 
            onClick={onClose}
          >
            Check TOB
          </button>
          
          <button 
            type="button" 
            className="btn btn-primary" 
            onClick={onConfirm} 
            disabled={isButtonDisabled}
            style={{ minWidth: '120px' }}
          >
            {isButtonDisabled ? `Wait (${countdown}s)` : 'Proceed'}
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * UserDetailsForm Component
 */
export default function UserDetailsForm() {
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('');
  const [tob, setTob] = useState('');
  const [country, setCountry] = useState('');
  const [state, setState] = useState('');
  const [city, setCity] = useState('');
  
  // New state to control the modal visibility
  const [showModal, setShowModal] = useState(false);
  
  const navigate = useNavigate();

  // 1. Initial Submit handler - Just opens the modal
  const handleInitialSubmit = (e) => {
    e.preventDefault();
    setShowModal(true);
  };

  // 2. Final Submit handler - Runs after user clicks "Proceed" in modal
  const handleFinalSubmit = async () => {
    setShowModal(false); // Close modal

    try {
      const details = await api.post('/user/detail2', {
        dob,
        gender,
        tob,
        country,
        state,
        city
      });

      if (details) {}
      
      navigate('/user/success');

    } catch (err) {
      alert("Internet problem! please try again");
      console.error('Signup error:', err.response || err);
      redirect('/user/detail2');
    }
  };

  return (
    <>
      {/* <Header /> */}

      {/* RENDER THE MODAL */}
      <ConfirmationModal 
        show={showModal} 
        onClose={() => setShowModal(false)} 
        onConfirm={handleFinalSubmit} 
      />

      {/* --- ADD THIS CSS TO YOUR UserForm2.css OR USE INLINE STYLES BELOW --- */}
      <style>{`
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(0, 0, 0, 0.85); /* Dark background */
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
        }
        .modal-content-custom {
          background-color: #1a1a1a; /* Match your dark theme */
          color: white;
          border: 1px solid #444;
          border-radius: 12px;
          max-width: 400px;
          width: 90%;
          box-shadow: 0 4px 20px rgba(0,0,0,0.5);
        }
      `}</style>

      <div className="form-container-wrapper my-5 d-flex justify-content-center align-items-center">
        <div className="text-center d-flex flex-column justify-content-center align-items-center">
          
          <div className="form-card p-4 p-md-5">
            <h1 className="form-title mb-4 mb-lg-5 pb-2">Enter birth details</h1>
            
            {/* Point onSubmit to the INITIAL handler */}
            <form onSubmit={handleInitialSubmit}>
              <div className="d-flex flex-column gap-3">

                {/* Gender Selection */}
                <select
                  className="form-select custom-select"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  required
                >
                  <option value="" disabled>Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>

                {/* Country */}
                <div className="position-relative">
                  <input
                    type="text"
                    className="form-control custom-input"
                    placeholder="Country"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    required
                  />
                </div>

                {/* State */}
                <div className="position-relative">
                  <input
                    type="text"
                    className="form-control custom-input"
                    placeholder="State"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    required
                  />
                </div>

                {/* City */}
                <div className="position-relative">
                  <input
                    type="text"
                    className="form-control custom-input"
                    placeholder="City"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                  />
                </div>

                {/* DOB */}
                <div className="position-relative d-flex align-items-center">
                  <label>DOB: </label>
                  <input
                    type="date"
                    className="form-control custom-input "
                    placeholder="DOB"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    onFocus={(e) => (e.target.type = 'date')}
                    onBlur={(e) => (e.target.type = 'date')}
                    required
                  />
                </div>

                {/* Time */}
                <div className="position-relative d-flex align-items-center">
                  <label>TOB: </label>
                  <input
                    id='time-input'
                    type="time"
                    className="form-control custom-input"
                    placeholder="Use time selector ->"
                    value={tob}
                    onChange={(e) => setTob(e.target.value)}
                    onFocus={(e) => (e.target.type = 'time')}
                    onBlur={(e) => (e.target.type = 'text')}
                    required
                  />
                </div>
                
                <p className="note-text text-danger ">
                   ( Time must be more accurate ) 
                </p>

                {/* Action Buttons */}
                <div className="d-flex justify-content-center gap-3 ">
                    <button type="button" className="btn btn-back">
                      Back
                    </button>
                  <button type="submit" className="btn btn-next">
                    Next
                  </button>
                </div> 

              </div> 
            </form>
          </div>
        </div>
      </div>
    </>
  );
}