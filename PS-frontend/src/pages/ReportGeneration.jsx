import React, { useEffect, useState, useRef, useCallback } from 'react';
import '../styles/ReportGeneration.css'; // New styles for the redesigned UI
import { useNavigate } from 'react-router-dom';
import api from '../api';

const CheckmarkIcon = () => (
  <svg className="status-icon success" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
    <circle className="checkmark-circle" cx="26" cy="26" r="25" fill="none"/>
    <path className="checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
  </svg>
);

const ErrorIcon = () => (
  <svg className="status-icon error" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
    <circle className="error-circle" cx="26" cy="26" r="25" fill="none"/>
    <path className="error-x-1" strokeLinecap="round" fill="none" d="M16 16 36 36"/>
    <path className="error-x-2" strokeLinecap="round" fill="none" d="M36 16 16 36"/>
  </svg>
);

const GeneratingSpinner = () => (
  <div className="generating-spinner"></div>
);

/**
 * ReportGeneration Component
 *
 * This page handles the multi-step process of generating user reports.
 * It shows a loading state, a success state with a brief delay before redirecting,
 * and an error state with options to retry or go home.
 */
export default function ReportGeneration() {
  const [status, setStatus] = useState('generating'); // 'generating', 'success', 'error'
  const [countdown, setCountdown] = useState(5);
  const navigate = useNavigate();

  // Ref to prevent multiple concurrent API calls
  const apiCallInProgress = useRef(false);

  const generateReport = useCallback(async () => {
    if (apiCallInProgress.current) return;

    apiCallInProgress.current = true;
    setStatus('generating');

    try {
      await api.post('/user/generateTags');
      const storyCheck = await api.post('/user/reportGeneration');

      if (storyCheck === null || storyCheck.status >= 300) {
        throw new Error(`Story report generation failed or returned an invalid response. Status: ${storyCheck?.status}`);
      }

      const res = await api.put('/auth/hide-profile');
      await api.post('/user/updateTags');

      if (res.status === 200 && res.data.token) {
        localStorage.setItem('token', res.data.token);
        setStatus('success');
      } else {
        throw new Error(`Profile update did not return a valid token. Status: ${res.status}`);
      }
    } catch (error) {
      console.error(`Error during report generation process:`, error.response?.data || error.message || error);
      setStatus('error');
    } finally {
      apiCallInProgress.current = false;
    }
  }, []); // This function is stable and doesn't need dependencies.

  // Initial API call on component mount
  useEffect(() => {
    generateReport();
  }, [generateReport]);

  // Countdown and redirect logic for the success state
  useEffect(() => {
    if (status === 'success') {
      if (countdown === 0) {
        navigate('/user/home');
        return;
      }

      const timer = setTimeout(() => {
        setCountdown(c => c - 1);
      }, 1000);

      return () => clearTimeout(timer);
    }
  }, [status, countdown, navigate]);

  const handleRetry = () => {
    generateReport();
  };

  const renderContent = () => {
    switch (status) {
      case 'generating':
        return (
          <>
            <GeneratingSpinner />
            <h2 className="status-title">Generating Your Insights</h2>
            <p className="status-message">This may take a minute. We're analyzing your profile to create a personalized report.</p>
          </>
        );
      case 'success':
        return (
          <>
            <CheckmarkIcon />
            <h2 className="status-title">Success!</h2>
            <p className="status-message">Your report has been generated. Redirecting you to the homepage in {countdown} seconds...</p>
          </>
        );
      case 'error':
        return (
          <>
            <ErrorIcon />
            <h2 className="status-title">Something Went Wrong</h2>
            <p className="status-message">We couldn't generate your report. Please try again or return to the homepage.</p>
            <div className="button-group">
              <button className="btn btn-primary" onClick={handleRetry}>
                Try Again
              </button>
              <button className="btn btn-secondary" onClick={() => navigate('/user/home')}>
                Go to Home
              </button>
            </div>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="report-gen-wrapper">
      <div className="report-gen-card fade-in-up">{renderContent()}</div>
    </div>
  );
}