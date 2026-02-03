import React from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import '../styles/ManifestoPage.css';
import ExpandableText from '../components/ExpandableText';

const ManifestoPage = () => {
  return (
    <>
      <Header />
      <div className="about-wrapper min-vh-100">
        
        {/* --- Hero Section & Philosophy --- */}
        <div className="container pt-5 pb-5 text-center">
          <h1 className="brand-title mb-3">PurposeSync</h1>
          <p className="hero-subtitle mx-auto fst-italic ">
            "Ambition without alignment is just exhaustion."
          </p>
          
          <div className="row justify-content-center mt-4">
            <div className="col-11 col-md-8">
              <p className="section-text lead">
                Every human being carries the potential to lead — within their family, their community, or the world — yet most people never fully recognize what they are capable of.
              </p>
              <ExpandableText />
              <blockquote className="blockquote text-center border-top border-secondary pt-3 mt-4">
                <p className="mb-0 fst-italic" style={{ fontSize: '1rem', color: 'rgba(255, 255, 255, 0.7)' }}>
                  We don’t promise to fix you.
                  <br />
                  We help you recognize yourself — and align with what truly fits.
                </p>
              </blockquote>
            </div>
          </div>
        </div>

        {/* --- Pillar 1: Internal Alignment --- */}
        <div className="container px-3 mb-5">
          <div className="d-flex align-items-center mb-4">
            <div className="section-line me-3"></div>
            <h3 className="section-title m-0">Internal Alignment <span className="fw-light text-muted fs-6 ms-2">(Know Yourself)</span></h3>
          </div>
          
          <div className="row g-4">
            {/* Feature 1: Story Mode */}
            <div className="col-12 col-md-6">
              <div className="feature-card p-4 h-100">
                <h5 className="mb-2">Story Mode ( Home )</h5>
                <p className="motto-text mb-3">"Life is a narrative, not a spreadsheet."</p>
                <p className="feature-desc">
                  Raw data can be overwhelming. Story Mode translates complex astrological and psychological insights into a coherent narrative about your life. It connects the dots between your past patterns and your future potential.
                </p>
              </div>
            </div>

            {/* Feature 2: Deep Dive */}
            <div className="col-12 col-md-6">
              <div className="feature-card p-4 h-100">
                <h5 className="mb-2">Deep Dive</h5>
                <p className="motto-text mb-3">"Surface-level answers lead to surface-level lives."</p>
                <p className="feature-desc">
                  When you are ready for details, Deep-Dive peels back the layers. We combine Vedic precision with psychological frameworks to analyze your specific traits. No generic horoscopes—just a rigorous analysis of your unique design.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* --- Pillar 2: External Alignment --- */}
        <div className="container px-3 mb-5">
          <div className="d-flex align-items-center mb-4">
            <div className="section-line me-3"></div>
            <h3 className="section-title m-0">External Alignment <span className="fw-light text-muted fs-6 ms-2">(Find Your People)</span></h3>
          </div>

          <div className="row g-4">
            
            {/* Feature 3: Sync Score */}
            <div className="col-12 col-md-6">
              <div className="feature-card p-4 h-100">
                <h5 className="mb-2">The Sync Score</h5>
                <p className="motto-text mb-3">"Compatibility isn't magic; it's mechanics."</p>
                <p className="feature-desc mb-4">
                  Stop guessing who you will get along with. We mathematically evaluate the resonance between your nature and others' to help you identify friction or flow before you even say hello.
                </p>

                {/* Visual Details for Echo/Collab */}
                <div className="d-flex flex-column gap-3">
                  <div className="p-2 rounded bg-dark-subtle d-flex align-items-center">
                    <div className="score-dot echo me-3"></div>
                    <div>
                      <h6 className="mb-0 text-echo small fw-bold">Echo (Resonance)</h6>
                      <span className="small text-white-50">People who reflect your values.</span>
                    </div>
                  </div>
                  <div className="p-2 rounded bg-dark-subtle d-flex align-items-center">
                    <div className="score-dot collab me-3"></div>
                    <div>
                      <h6 className="mb-0 text-collab small fw-bold">Collab (Harmony)</h6>
                      <span className="small text-white-50">People who balance your weaknesses.</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Feature 4: Connections */}
            {/* <div className="col-12 col-md-6">
              <div className="feature-card p-4 h-100 d-flex flex-column">
                <div>
                  <h5 className="mb-2">Connections</h5>
                  <p className="motto-text mb-3">"Growth is environmental."</p>
                  <p className="feature-desc">
                    You are the average of the people you surround yourself with. Our Connections feature isn't about gathering followers; it’s about filtering for friction. 
                  </p>
                  <p className="feature-desc mt-3">
                    We help you find like-minded peers and collaborators who naturally align with your purpose, making growth feel effortless rather than forced.
                  </p>
                </div>
              </div>
            </div> */}

          </div>
        </div>

        {/* --- Outcome Section --- */}
        <div className="container pt-4 pb-5 text-center">
          <div className="outcome-box mx-auto p-4 p-md-5">
            <h2 className="text-white mb-3">Clarity. Connection. Momentum.</h2>
            <p className="section-text mx-auto" style={{maxWidth: '600px'}}>
              When you understand your story and find the people who fit into it, the friction disappears. You stop forcing progress and start flowing in the right direction. 
              <br /><br />
              <span className="text-highlight fw-bold">That is the power of alignment.</span>
            </p>
          </div>
        </div>

      </div>
    </>
  );
};

export default ManifestoPage;