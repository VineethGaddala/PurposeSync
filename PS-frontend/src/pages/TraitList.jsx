import React from 'react';
import '../styles/TraitsList.css';
import Header from '../components/Header'
// A simple, reusable component for each trait in the list
const TraitItem = ({ traitName }) => {
  const handleKnowMore = () => {
    alert(`You clicked 'Know' for the trait: ${traitName}`);
  };

  return (
    <div className="trait-item my-1">
        <div className='d-flex justify-content-between align-items-center p-3 '>
            <span className="trait-name">{traitName}</span>
            <button className="btn know-button" onClick={handleKnowMore}>
                Know
            </button>
      </div>
    </div>
  );
};

// The main list component
const TraitsListComponent = () => {
  const personalityTraits = [
    "Thoughtful", "Adaptable", "Ambitious", "Empathetic", 
    "Competitive", "Growth", "Resilient", "Creative", 
    "Disciplined", "Optimistic", "Pragmatic",
    "Thoughtful", "Adaptable", "Ambitious", "Empathetic", 
  ];

  return (
    <>
        <Header />
        <div className="traits-container vh-100 d-flex flex-column p-3">
        
        <div className="traits-header d-flex align-items-center pb-3">
            <h4 className="mb-0">Your Traits</h4>
        </div>
        
        {/* Traits List Body */}
        <div className="traits-body flex-grow-1">
            {/* <p className="text-white pb-3 ">Uderstand yourself better with traits</p> */}
            <div className="traits-list">
            {personalityTraits.map((trait, index) => (
                <TraitItem key={index} traitName={trait} />
            ))}
            </div>
        </div>
        </div>
    </>
  );
};

export default TraitsListComponent;