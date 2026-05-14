import React, { useState, useEffect } from "react";
import ReactMarkdown from 'react-markdown';
import 'bootstrap/dist/css/bootstrap.min.css';
import '../styles/CardList.css';
import api from "../api";
import { Link } from "react-router-dom";
import LoadingDots from './LoadingDots'; // Import the LoadingDots component
import { useAuth } from "./useAuth";

function ExpandableCard({ title, text }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="card mb-3 shadow-sm border-0 rounded-4" >
      <div className="card-body crd-bdy" onClick={toggleExpand} style={{ cursor: 'pointer' }}>
        {/* Heading */}
        <div className="d-flex justify-content-between align-items-center text-center mb-3">
          <h5 className="card-title">{title}</h5>
          <Link
            to="/user/AssistantChat"
            state={{
              initialQuery: title === 'Your Learning Style' 
                ? "Let's deep dive into my Learning and Working Styles"
                : `Let's deep dive into my ${
                title === 'Your Personality'
                  ? 'Personality'
                  : title
              }`, 
              openSuggestions: true
            }}
            className="btn " id="deep-dive-btn" >Deep Dive</Link>
        </div>

        {/* Body text */}
        <div className="mb-2 " style={{
          maxHeight: isExpanded ? 'none' : '120px',
          overflow: 'hidden',
          transition: 'max-height 0.3s ease',
          display: '-webkit-box',
          WebkitLineClamp: isExpanded ? 'unset' : '3',
          WebkitBoxOrient: 'vertical'
        }}>
          {text}
          <br />
        </div>
        
          <p className=" py-2 mb-0"> </p>

        {/* Read more button */}
        {/* <div className="text-center">
          <button 
            onClick={toggleExpand} 
            className="btn btn-link text-decoration-none "
            id="view-more-btn"
          >
            {isExpanded ? 'View less ▲' : 'View more...'}
          </button>
        </div> */}

      </div>
    </div>
  );
}

export default function CardList() {

  const [storyData, setStoryData] = useState({});
  const [isLoading, setIsLoading] = useState(true); // Add isLoading state
  const [showBonus, setShowBonus] = useState(false);
  const { profileStatus } = useAuth();

  useEffect(() => {
    const handleStoryMode = async () => {
      // Don't run if the profile status isn't what we expect
      if (profileStatus !== 'hide') {
        setIsLoading(false); // Ensure loading is false if not 'hide'
        return;
      }

      const cachedStory = sessionStorage.getItem('storyData');
      if (cachedStory) {
        setStoryData(JSON.parse(cachedStory));
        setIsLoading(false); // Data found in cache, stop loading immediately
        return; // Exit early, no need to call API
      }
      // If no cached data, proceed to fetch from API

      try {
          setIsLoading(true); // Set loading to true before fetching
  
          const details = await api.get('/user/storyMode');
          
          if (details && details.data) {
            const processedData = {
              ...(details.data.story_mode || {}),
              swot_analysis: details.data.swot_analysis
            };
            setStoryData(processedData);
            sessionStorage.setItem('storyData', JSON.stringify(processedData));
          }
      } catch (err) {
        console.error('story mode generation error', err.response || err);
      } finally {
        setIsLoading(false); // Ensure loading is always stopped after the API attempt
      }
    };

    handleStoryMode();
  }, [profileStatus]); // This effect now correctly depends on profileStatus


  const cardsData = [
    
    {
      title: "Your Personality",
      text: storyData?.blueprint || "Complete basic profile to get personalised insights."
    },
    {
      title: "Your Learning Style",
      text: storyData?.operational_style || "Complete basic profile to get personalised insights."
    },
    {
      title: "Communication Style",
      text: storyData?.communication_style || "Complete basic profile to get personalised insights."
    },
    {
      title: "Strengths & Weakness",
      text: (storyData?.swot_analysis) ? (
        <div>
          {/* Strengths Section */}
          {(storyData.swot_analysis.strengths?.length > 0) && (
            <div className="mb-3">
              <h5 className="swot-sub-heading">Strengths :</h5>
              <ul className="mb-1">
                {storyData.swot_analysis.strengths.map((s, i) => (
                  <li className="mb-2" key={i}>{s}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Weaknesses Section - Fixed the .length check */}
          {(storyData.swot_analysis.weaknesses?.length > 0) && (
            <div>
              <h5 className="swot-sub-heading">Weaknesses :</h5>
              <ul className="mb-1">
                {storyData.swot_analysis.weaknesses.map((w, i) => (
                  <li className="" key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ) : "Complete basic profile to get personalised insights."
    },
    {
      title: "Career & Purpose",
      text: storyData?.career_purpose || "Complete basic profile to get personalised insights."
    },
    
  ];

  const bonusCards = [
    
    {
      title: "Present Experience",
      text: storyData?.current_chapter || "Complete basic profile to get personalised insights."
    },
    {
      title: "What is Next?",
      text: storyData?.future_chapter || "Complete basic profile to get personalised insights."
    },
    {
      title: "Past Experience",
      text: storyData?.past_chapter || "Complete basic profile to get personalised insights."
    }
  ];

  return (
    <div className="container py-4"> 
      {isLoading ? (
        <div className="text-center py-5">
          <LoadingDots />
          <p className="text-white-50 mt-3">Loading insights...</p>
        </div>
      ) : (
        <>
          {cardsData.map((card, index) => (
            <ExpandableCard key={index} title={card.title} text={card.text} />
          ))}

          {showBonus && bonusCards.map((card, index) => (
            <ExpandableCard key={`bonus-${index}`} title={card.title} text={card.text} />
          ))}

          {!showBonus && (
            <div className="text-center mt-3" >
              <button className=" rounded-pill px-4 py-1" onClick={() => setShowBonus(true)} id="bonus-button">
                More...
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
