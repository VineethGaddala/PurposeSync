import React, { useState } from 'react';
import '../styles/ExpandableText.css';

export default function ExpandableText() {
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleReadMore = (e) => {
    e.preventDefault(); // Prevent the link from navigating
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="expandable-section">
      {/* This is the content that will be hidden/shown */}
      <div className={`expandable-content ${isExpanded ? 'expanded' : ''}`} aria-expanded={isExpanded}>
        <p className="section-text mt-3">
          Human potential is often wasted not because of a lack of talent, but because of a lack of clarity.
        </p>
        <p className="section-text mt-3">
          Because every person is unique, their life path is unique too — and true fulfillment comes not from chasing someone else’s definition of success, but from discovering the one direction, and role where you are naturally meant to thrive.
        </p>
        <p className="section-text mt-3">
          PurposeSync helps you understand who you truly are — so your purpose, direction, and untapped potential can emerge naturally.
        </p>
      </div>

      {/* This is the "Read more..." / "Read less..." link */}
      <a href="#" onClick={toggleReadMore} className="read-more-link" aria-controls="expandable-content">
        {isExpanded ? 'Read less...' : 'Read more...'}
      </a>
    </div>
  );
}
