import React, { useState, useEffect } from 'react';
import '../styles/Signup.css'; // Custom styles for this component
import { Link, useNavigate } from 'react-router-dom';
import api from '../api'; // <-- Import our new api instance

// A small, reusable icon component for providing clear validation feedback.
const ValidityIndicator = ({ isValid }) => (
  <span className={`validity-indicator ${isValid ? 'valid' : 'invalid'}`}>
    {isValid ? '✓' : '○'}
  </span>
);

export default function SignUp() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // State for providing professional, non-blocking user feedback
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [passwordValidity, setPasswordValidity] = useState({
    minLength: false,
    hasUpper: false,
    hasNumber: false,
  });

  const navigate = useNavigate();

  // This effect runs whenever the password changes, providing real-time validation.
  useEffect(() => {
    setPasswordValidity({
      minLength: password.length >= 8,
      hasUpper: /[A-Z]/.test(password),
      hasNumber: /[0-9]/.test(password),
    });
  }, [password]);

  const allPasswordChecksPassed = Object.values(passwordValidity).every(Boolean);
  const passwordsMatch = password && password === confirmPassword;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); // Clear previous errors on a new submission

    // --- Enhanced Validation ---
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!allPasswordChecksPassed) {
      setError("Password does not meet all requirements.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await api.post('/auth/signup', {
        fullName,
        email,
        password,
      });

      if (res.status === 201 && res.data.token) {
        // On successful signup, log the user in and navigate to the main app
        localStorage.setItem('token', res.data.token);
        navigate('/user/home'); // Navigate to a protected route, not back to login
      }
    } catch (err) {
      // Check for a 429 Too Many Requests status, which we'll interpret as a rate limit hit.
      if (err.response && err.response.status === 429) {
        setError("Today's registration limits are completed. Please try again tomorrow.");
      } else if (err.response && err.response.status === 409) {
        // Check for a 409 Conflict status, which we'll interpret as "user already exists".
        setError('An account with this email already exists. Please log in.');
      } else {
        // For other errors
        const errorMessage = err.response?.data?.message || 'Signup failed! Please try again.';
        setError(errorMessage);
      }
      console.error('Signup error:', err.response || err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="signup-container-wrapper d-flex justify-content-center align-items-start">
      <div className="text-center d-flex flex-column justify-content-center align-items-center  mx-3" style={{width: '100%', maxWidth: '400px'}}>
        
        {/* App Logo/Name */}
        {/* <h4 className="app-title">PurposeSync</h4> */}
        {/* <p className="app-subtitle mb-5">Connect with your purpose</p> */}
        
        {/* Sign Up Form Card */}
        <div className="signup-card p-4 p-md-5">
          <h5 className="signup-title text-start">Create your account</h5>

          <form onSubmit={handleSubmit} method='POST' noValidate className='pb-2' >
            <div className="d-flex flex-column gap-3">
              
              {/* Full Name Input */}
              <div className="form-group text-start">
                <label htmlFor="fullNameInput" className="form-label">Full Name</label>
                <input
                  type="text"
                  className="form-control custom-input"
                  id="fullNameInput"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  autoComplete="name"
                />
              </div>

              {/* Email Input */}
              <div className="form-group text-start">
                <label htmlFor="emailInput" className="form-label">Email</label>
                <input
                  type="email"
                  className="form-control custom-input"
                  id="emailInput"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>

              {/* Password Input */}
              <div className="form-group text-start">
                <label htmlFor="passwordInput" className="form-label">Password</label>
                <input
                  type="password"
                  className="form-control custom-input"
                  id="passwordInput"
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="new-password"
                />
              </div>

              {/* Confirm Password Input */}
              <div className="form-group text-start">
                <label htmlFor="confirmPasswordInput" className="form-label">Confirm Password</label>
                <input
                  type="password"
                  className="form-control custom-input"
                  id="confirmPasswordInput"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  autoComplete="new-password"
                />
              </div>

              {/* Interactive Password Requirements Box */}
              <div className="password-hint-box mt-2">
                <ul className="hint-list">
                  <li className={passwordValidity.minLength ? 'hint-valid' : ''}>
                    <ValidityIndicator isValid={passwordValidity.minLength} />
                    At least 8 characters
                  </li>
                  <li className={passwordValidity.hasUpper ? 'hint-valid' : ''}>
                    <ValidityIndicator isValid={passwordValidity.hasUpper} />
                    Contains an uppercase letter
                  </li>
                  <li className={passwordValidity.hasNumber ? 'hint-valid' : ''}>
                    <ValidityIndicator isValid={passwordValidity.hasNumber} />
                    Contains a number
                  </li>
                  {/* This check only appears after the user starts typing in the confirm password field */}
                  {confirmPassword.length > 0 && (
                    <li className={passwordsMatch ? 'hint-valid' : 'hint-invalid'}>
                      <ValidityIndicator isValid={passwordsMatch} />
                      Passwords match
                    </li>
                  )}
                </ul>
              </div>

              {/* Display Form Error Message */}
              {error && <div className="form-error text-danger small text-center mt-2">{error}</div>}

              {/* Sign Up Button */}
              <button 
                type="submit" 
                className="btn btn-primary btn-sign-up mt-4"
                disabled={isLoading || !allPasswordChecksPassed || !passwordsMatch}
              >
                {isLoading ? 'Signing Up...' : 'Sign Up'}
              </button>

              {/* OR Separator */}
              {/* <div className="or-separator my-4 d-flex align-items-center justify-content-center">
                <span className="line"></span>
                <span className="or-text px-2">or</span>
                <span className="line"></span>
              </div> */}

              {/* Already have an account? Sign in */}
              {/* <p className="signin-text">
                Already have an account? <Link to="/auth/login" className="signin-link">Sign in</Link>
              </p> */}

            </div>
          </form>
        </div>

        {/* OR Separator */}
        {/* <div className="or-separator my-4 d-flex align-items-center justify-content-center">
          <span className="line"></span>
          <span className="or-text px-2">or</span>
          <span className="line"></span>
        </div> */}

        {/* Already have an account? Sign in */}
        <p className="signin-text mt-3">
          Already have an account? <Link to="/auth/login" className="signin-link">Sign in</Link>
        </p>

        {/* Bottom Dashes */}
        {/* <div className="divider-dash my-4 mx-auto"></div> */}

        {/* Terms and Privacy Policy */}
        {/* <p className="terms-privacy-text px-4">
          By signing up, you agree to our Terms of Service <br />
          and Privacy Policy
        </p> */}
      </div>
    </div>
  );
}