import React, { useState } from 'react';
import Header from '../components/Header';
import '../styles/UserForm1.css';
import { useNavigate } from 'react-router-dom';
import api from '../api';

// --- MAIN APP COMPONENT ---
// This component renders the theme selection UI. It uses Bootstrap's flexbox
// utilities to perfectly center the content both vertically and horizontally.
export default function App() {
  const [textRed, setTextRed] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async(e) => {
    e.preventDefault();
    // The submit event's submitter gives us the button that was clicked.
    const theme = e.nativeEvent.submitter.value;

    try{
      const details = await api.post('/user/detail1',{
        theme
      });
      if (details.status === 200 && theme === 'astrology') {
      // Navigate to the next step for 'astrology'
      navigate('/user/detail2');
    }

    } catch (err) {
    const errorMessage = err.response?.data?.message || 'Submission failed! Please try again.';
    alert(errorMessage);
    console.error('Signup error:', err.response || err);
    redirect('/user/detail2');
    }

    
  };

  return (
    <>
      <Header />
      <div className="container d-flex align-items-center justify-content-center mt-5" >
        <div className="d-flex flex-column justify-content-center align-items-center text-center  px-3 ">

          <h3 className="font-serif-display mb-4" style={{ fontSize: '1.5rem' }}>
            Choose a theme
          </h3>

          <div className="d-flex flex-column gap-1 w-80" >
            <form onSubmit={handleSubmit}>
            <button type="submit" name="theme" value="astrology" className="btn btn-app-bright d-flex align-items-center justify-content-center">
              Astrology
            </button>
            
            <div className="d-flex align-items-center my-2">
              <hr className="divider-line" />
              <span className="mx-3 text-app-muted">or</span>
              <hr className="divider-line" />
            </div>

            <button type="button" className="btn btn-app-muted " onClick={()=>setTextRed(true)}>
              Psychology
            </button>
            </form>
          </div>
          
          <p className={textRed ? "text-danger mt-5 text-app-muted" : 'text-white mt-5 text-app-muted'} style={{ maxWidth: '320px' }}>
            Note: Psychology theme is under development. Now, please go with the Astrology theme.
          </p>

        </div>
      </div>
    </>
  );
}
