import { useState, useEffect } from 'react';
import Header from '../components/Header'
import ProfileCompletion from '../components/ProfileCompletion'
import TabbingComponent from '../components/TabbingComponent'
import { useAuth } from '../components/useAuth';
// import api from '../api';


function Home() {
  const [profileProgress, setProfileProgress] = useState(null);
  const { profileStatus } = useAuth();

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

  return (
    <>
      <Header />
      <ProfileCompletion progress={profileProgress} />
      {/* <CardList /> */}
      <TabbingComponent />
    </>
  )
}

export default Home
