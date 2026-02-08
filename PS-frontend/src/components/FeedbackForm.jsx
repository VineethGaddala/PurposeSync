import React, { useState } from 'react';
import { Star, Send, X, ThumbsUp, ThumbsDown, MessageSquare } from 'lucide-react';
import '../styles/FeedbackForm.css';
import api from '../api';

const FeedbackForm = ({ userId, onClose }) => {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  
  // Hover state for star ratings
  const [hoverState, setHoverState] = useState({ story: 0, deepDive: 0 });

  const [formData, setFormData] = useState({
    storyRating: 0,
    storyResonance: '',
    deepDiveRating: 0,
    deepDiveExperience: '',
    valuableInsights: null,
    improvements: '',
  });

  const handleStarClick = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
        // Use the project's standard 'api' instance for consistency and correctness.
        const response = await api.post('/feedback/', { userId, ...formData });

        // Axios throws for non-2xx responses, but we can check status for clarity.
        if (response.status === 200 || response.status === 201) {
            setSuccess(true);
            setTimeout(() => onClose && onClose(), 3000);
        }
    } catch (error) {
        console.error("Feedback submission error:", error);
    } finally {
        setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="feedback-card success-card">
        <div className="success-icon-wrapper">
          <Star className="success-star" size={40} fill="#FFD700" />
        </div>
        <h3>Feedback Received!</h3>
        <p>Thank you for helping us align PurposeSync.</p>
      </div>
    );
  }

  return (
    <div className="feedback-card">
      {onClose && (
        <button onClick={onClose} className="close-btn">
          <X size={20} />
        </button>
      )}

      <div className="feedback-header">
        <h1>Feedback</h1>
        <p>Your insights shape our future.</p>
      </div>

      <form onSubmit={handleSubmit} className="feedback-form">
        
        {/* Section 1: Story Mode */}
        <div className="form-group">
          <label>
            {/* <span className="label-icon story">✨</span>  */}
            How much did the "Story Mode" resonate with you?
          </label>
          <div className="star-row" onMouseLeave={() => setHoverState(prev => ({ ...prev, story: 0 }))}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                size={28}
                className={`star-icon ${star <= (hoverState.story || formData.storyRating) ? 'filled story' : ''}`}
                onClick={() => handleStarClick('storyRating', star)}
                onMouseEnter={() => setHoverState(prev => ({ ...prev, story: star }))}
              />
            ))}
          </div>
          <input
            type="text"
            className="modern-input"
            placeholder="Did it feel accurate? Any specific part?"
            value={formData.storyResonance}
            onChange={(e) => setFormData({...formData, storyResonance: e.target.value})}
          />
        </div>

        {/* Section 2: Deep Dive */}
        <div className="form-group">
          <label>
            {/* <span className="label-icon deep-dive">🧠</span> */}
            Rate your "Deep Dive" AI Chat experience
          </label>
          <div className="star-row" onMouseLeave={() => setHoverState(prev => ({ ...prev, deepDive: 0 }))}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                size={28}
                className={`star-icon ${star <= (hoverState.deepDive || formData.deepDiveRating) ? 'filled deep-dive' : ''}`}
                onClick={() => handleStarClick('deepDiveRating', star)}
                onMouseEnter={() => setHoverState(prev => ({ ...prev, deepDive: star }))}
              />
            ))}
          </div>
          <input
            type="text"
            className="modern-input"
            placeholder="Was the advice clear? Did it answer your core question?"
            value={formData.deepDiveExperience}
            onChange={(e) => setFormData({...formData, deepDiveExperience: e.target.value})}
          />
        </div>

        {/* Section 3: Value (Segmented Control) */}
        <div className="form-group">
          <label>Did PurposeSync give you valuable insights?</label>
          <div className="segmented-control">
            <button
              type="button"
              className={`segment-btn ${formData.valuableInsights === true ? 'active yes' : ''}`}
              onClick={() => setFormData({...formData, valuableInsights: true})}
            >
              <ThumbsUp size={16} /> Yes
            </button>
            <button
              type="button"
              className={`segment-btn ${formData.valuableInsights === false ? 'active no' : ''}`}
              onClick={() => setFormData({...formData, valuableInsights: false})}
            >
              <ThumbsDown size={16} /> Not Really
            </button>
          </div>
        </div>

        {/* Section 4: Improvements */}
        <div className="form-group">
          <label><MessageSquare size={16} className="inline-icon"/> What can we improve? (Features, Bugs, etc.)</label>
          <textarea
            className="modern-textarea"
            rows="3"
            placeholder="Be honest, we can take it!"
            value={formData.improvements}
            onChange={(e) => setFormData({...formData, improvements: e.target.value})}
          />
        </div>

        <button type="submit" className="submit-btn" disabled={loading}>
          {loading ? 'Sending...' : <>Submit Feedback <Send size={18} /></>}
        </button>

      </form>
    </div>
  );
};

export default FeedbackForm;