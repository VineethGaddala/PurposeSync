import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/LandingPage.css'; // Import the new stylesheet

const LandingPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      navigate('/user/home');
    }
  }, [navigate]);

  const handleScroll = (id) => {
    const element = document.getElementById(id);
    if (element) {
      // Offset to account for navbar height if it were fixed
      const yOffset = -80; 
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({top: y, behavior: 'smooth'});
    }
  };

  return (
    
    <div className="landing-page-wrapper ">
      {/* --- NAVBAR --- */}
      <nav className="navbar navbar-dark pt-4 pb-3 ">
        <div className="container">
          <div className="d-flex w-100 justify-content-between align-items-center">
            {/* Left: Logo */}
            <span
          className=" "
          id="logo"
          style={{ letterSpacing: "1px", fontWeight: 600}}
        >
          PurposeSync
        </span>

            {/* Center: Nav Links (Desktop) */}
            <div className="d-none d-md-flex gap-4">
              <button onClick={() => handleScroll('philosophy')} className="nav-link-landing">Theme</button>
              <button onClick={() => handleScroll('features')} className="nav-link-landing">Features</button>              <button onClick={() => handleScroll('user-flow')} className="nav-link-landing">User Flow</button>

            </div>

            {/* Right: Auth Buttons */}
            <div className="d-flex gap-3 align-items-center">
              <button 
                onClick={() => navigate('/auth/signup')}
                className="d-none d-md-block btn btn-outline-secondary text-light rounded-pill px-4"
              >
                signup
              </button>
              <button 
                onClick={() => navigate('/auth/login')}
                className=" btn btn-primary shadow-sm btn-get-started"
              >
                Login 
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* --- HERO SECTION --- */}
      <header className="container text-center py-5 my-md-5">
       
        
        <h1 className="display-3 fw-bold mb-4 text-light pt-5">
          Discover your <i> uniqueness.</i><br />
          {/* <span className="hero-text-gradient">Stop drifting.</span> */}
        </h1>

         {/* <div className="d-inline-block px-3 py-1 mb-4  " style={{ fontSize: '0.85rem' }}>
          Self-Discovery, made clear.
        </div> */}

        <div className="row justify-content-center">
          <div className="col-md-8">
            <p className="lead  mb-5"
            style={{opacity:'80%'}}>
              We help you understand your true self using ancient Astrology and modern Psychology — so your direction and potential become clear.
            </p>
          </div>
        </div>

        <div className="d-flex justify-content-center gap-3 flex-wrap pb-5">
          <button 
            onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })}
            className="btn btn-outline-secondary text-light rounded-pill px-4 py-2"
          >
            How it works
          </button>
          <button 
            onClick={() => navigate('/auth/signup')}
            className="btn btn-primary shadow-sm btn-get-started"
          >
            Get Started
          </button>
        </div>
      </header>

      {/* --- PHILOSOPHY SECTION --- */}
      <section id="philosophy" className="py-5 philosophy-section">
        <div className="container my-5">
          <div className="row align-items-center g-5">
            <div className="col-md-6">
              <h2 className="fw-bold mb-4 text-light">Theme of PurposeSync</h2>
              {/* <p className="text-secondary fs-5">
                Most apps try to tell you your future. We help you understand your nature.
              </p> */}
              <p className=""
              style={{opacity:'60%'}}>
                Every human carries meaningful potential, but most never activate it because they don't truly know themselves. This isn't a motivation problem. It's an awareness problem.
                <br /> <br />
                Every human is unique — with the potential for a great journey that can’t be copied.
                
              <br /> <br />
                And every great journey begins with self-discovery.
                That’s what reveals the direction, role, and field you’re naturally built for.

                PurposeSync guides you through this self-discovery process —
                so you can align with your real path in life.
              </p>
              <div className="ps-3 border-start border-4 border-info fst-italic text-light mt-4">
                "This explains why I am the way I am."
              </div>
            </div>
            
            <div className="col-md-6">
              <div className="p-4 rounded-4 philosophy-card">
                <h5 className="fw-bold text-light mb-3">Who is PurposeSync for?</h5>
                <ul className="list-unstyled "
                style={{opacity:'60%'}}>
                  {[
                    "You feel like you're drifting in life and want clarity.",
                    "You know something bigger is possible for you.",
                    "You are ready to see yourself honestly.",
                    // "You are tired of vague horoscopes."
                  ].map((item, i) => (
                    <li key={i} className="mb-3 d-flex align-items-start">
                      <span className="text-success me-2">✓</span> {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- FEATURES GRID --- */}
      <section id="features" className="container py-5 my-5">
        <div className="text-center mb-5">
          <h2 className="fw-bold mb-3">Your Alignment System</h2>
          <p className="text-secondary">Three pillars to help you find clarity.</p>
        </div>

        <div className="row g-4">
          {/* Feature 1 */}
          <div className="col-md-4">
            <div className="card h-100 p-4 feature-card">
              <div className="display-4 mb-3">📜</div>
              <h4 className="fw-bold text-light">Story Mode</h4>
              <p className="text-secondary small">
                Your life isn't random. It has themes, chapters, and turning points. 
                We convert your details into a structured narrative of insights.
              </p>
              <div className="mt-auto text-info small fw-bold">Internal Alignment &rarr;</div>
            </div>
          </div>

          {/* Feature 2 */}
          <div className="col-md-4">
            <div className="card h-100 p-4 feature-card">
              <div className="display-4 mb-3">💬</div>
              <h4 className="fw-bold text-light">Deep Dive AI</h4>
              <p className="text-secondary small">
                Have a question? Ask your blueprint. 
                "Why do I overthink?" or "What environments drain me?" 
                Get answers based on your unique data.
              </p>
              <div className="mt-auto text-info small fw-bold">Interactive Clarity &rarr;</div>
            </div>
          </div>

          {/* Feature 3 */}
          <div className="col-md-4">
            <div className="card h-100 p-4 feature-card">
              <div className="display-4 mb-3">🤝</div>
              <h4 className="fw-bold text-light">Aligned Connections</h4>
              <p className="text-secondary small">
                Self-awareness is incomplete if you are in the wrong circles. 
                Find people who share your values and direction.
              </p>
              <div className="mt-auto text-info small fw-bold">External Alignment &rarr;</div>
            </div>
          </div>
        </div>
      </section>

      {/* --- USER FLOW / HOW IT WORKS --- */}
      <section id="user-flow" className="py-5 my-5">
        <div className="container">
          <div className="text-center mb-5">
            <h2 className="fw-bold mb-3">Your Journey to Clarity</h2>
            <p className="">A simple,  stylstep-by-step path to self-discovery.</p>
          </div>
          
          <div className="row justify-content-center">
            <div className="col-md-8">
              <div className="user-flow-timeline">
                {/* Step 1 */}
                <div className="flow-step">
                  <div className="flow-step-number">1</div>
                  <div className="flow-step-content">
                    <h5 className="fw-bold text-light">Create Your Account</h5>
                    <p className=" small mb-0" 
                    style={{opacity:'70%'}} >A quick and secure signup to begin your journey. Your privacy is our priority.</p>
                  </div>
                </div>
                {/* Step 2 */}
                <div className="flow-step">
                  <div className="flow-step-number">2</div>
                  <div className="flow-step-content">
                    <h5 className="fw-bold text-light">Enter Birth Details</h5>
                    <p className=" small mb-0" 
                    style={{opacity:'70%'}} >Provide your date, time, and place of birth. This data is the foundation for your unique astrological blueprint.</p>
                  </div>
                </div>
                {/* Step 3 */}
                <div className="flow-step">
                  <div className="flow-step-number">3</div>
                  <div className="flow-step-content">
                    <h5 className="fw-bold text-light">Generate Your Report</h5>
                    <p className=" small mb-0" 
                    style={{opacity:'70%'}} >With one click, our system analyzes your data to generate a comprehensive set of insights about your core nature.</p>
                  </div>
                </div>
                {/* Step 4 */}
                <div className="flow-step">
                  <div className="flow-step-number">4</div>
                  <div className="flow-step-content">
                    <h5 className="fw-bold text-light">Read Your Story</h5>
                    <p className=" small mb-0" 
                    style={{opacity:'70%'}} >Explore your personalized "Story Mode". It translates complex data into a clear narrative about your strengths, challenges, and purpose.</p>
                  </div>
                </div>
                {/* Step 5 */}
                <div className="flow-step">
                  <div className="flow-step-number">5</div>
                  <div className="flow-step-content">
                    <h5 className="fw-bold text-light">Ask the Deep Dive AI</h5>
                    <p className=" small mb-0" 
                    style={{opacity:'70%'}} >Have specific questions? "Why do I procrastinate?" or "What career suits me?" Get instant, personalized answers from our AI assistant.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer id='' className="container text-center  mt-5">
        <div className='footer-section py-5'>
          <h3 className="fw-bold mb-4 pt-3">Curious for self-discovery?</h3>
          <button 
            onClick={() => navigate('/auth/signup')}
            className="btn btn-primary shadow-lg  btn-landing-primary"
          >
            Start your Journey
          </button>

        </div>
        
        <div className="border-secondary pt-5 w-75 mx-auto opacity-70">
          <a className="small text-decoration-none" style={{ fontSize: '0.7rem' }}>
            Map data © OpenStreetMap contributors.
          </a>
        </div>

        <div className="  border-secondary pb-4 mt-4 w-75 mx-auto opacity-70">
          <p className="small text-secondary mb-1">
            Built by <span className="text-light">Vineeth</span> — for people who are ready to understand themselves.
          </p>
          <p className="small" style={{ fontSize: '0.7rem' }}>
            © 2026 PurposeSync. No chaos. Just clarity.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;