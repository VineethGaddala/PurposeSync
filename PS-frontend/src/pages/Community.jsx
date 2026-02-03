import  { useState, useEffect } from 'react'
import Header from '../components/Header'
import { Container } from 'react-bootstrap'
import ProfileCompletion from '../components/ProfileCompletion'
import '../styles/Friends.css'

export default function Community() {
  const [profileProgress, setProfileProgress] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const payload = JSON.parse(atob(token.split('.')[1]));
    if (token) {
      const profileStatus = payload.user.profile_status;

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
  }, []);

  return (
    <>
      <Header />
      {profileProgress === 51 && (
        <Container className="friends-container d-flex flex-column align-items-center justify-content-center">
          <ProfileCompletion progress={profileProgress} />
          <div className="friends-info text-center mt-4 p-4 rounded shadow-sm ">
            <h5 className="mt-2 mb-3 fw-bold ">Communities</h5>
            <p className="mb-0 text-secondary">
              Complete your profile to create & join Communities!
            </p>
          </div>
        </Container>
      )}

      {profileProgress !== 51 && (
        <Container className="friends-container d-flex flex-column align-items-center justify-content-center">
          <div className="friends-info text-center mt-4 p-4 rounded shadow-sm ">
            <h5 className="mt-2 mb-3 fw-bold ">Communities</h5>
            <p className="mb-0 text-secondary">
              Coming soon!
            </p>
          </div>
        </Container>
      )}
    </>
  )
}
