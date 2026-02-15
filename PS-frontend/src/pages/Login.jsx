import React, { useState } from 'react';
import api from '../api'; // <-- Import our new api instance
import '../styles/Login.css'; // Custom styles for this component
import { useNavigate, Link } from 'react-router-dom';
 
/**
 * Login Component
 *
 * A React functional component for user login. It features email and password
 * input fields, "Forgot password?" and "Sign up" links, and a "Sign In" button.
 * The design strictly follows the provided Figma screenshot, using Bootstrap
 * for responsive layout and custom CSS for specific styling details.
 */
export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(''); // To hold and display login error messages
  const navigate = useNavigate();

  const handleSignIn = async (e) => {
    e.preventDefault();
    setError(''); // Reset error message on new submission
 
    try {
      const res = await api.post('/auth/login', {
        email,
        password,
      });
 
      if (res.status === 200 && res.data.token) {
        // 1. Store the token in localStorage
        localStorage.setItem('token', res.data.token);
        // 2. Navigate to the home page
        navigate('/user/home'); // Or to a user-specific dashboard
      }
    } catch (err) {
      console.error('Login error:', err.response || err);
      // Check for a 404 "Not Found" status, which we'll interpret as "user not found".
      // This is a common practice, but your backend might use a different status (e.g., 401).
      if (err.response && err.response.status === 404) {
        setError('No account found with this email. Please register first.');
      } else {
        // For other errors (e.g., 401 for wrong password, 500 for server error)
        const errorMessage = err.response?.data?.message || 'Login failed! Please check your credentials and try again.';
        setError(errorMessage);
      }
    }
  };

  return (
    <div className="login-container-wrapper d-flex justify-content-center align-items-start">
      <div className="text-center d-flex flex-column justify-content-center align-items-center mt-4" style={{minWidth:"75%"}}>
        
        {/* App Logo/Name */}
        <h5 className="logo-title">PurposeSync</h5>
        <p className="logo-subtitle mb-4">- Connect with your purpose -</p>

        {/* Login Form Card */}
        <div className="login-card p-4 p-md-5 pb-5">
          <h5 className="signup-title mb-1 text-start ">Login</h5>

          <form onSubmit={handleSignIn} method='POST'>
            {/* Error Message Display */}
            {error && (
              <div className="alert alert-danger mb-3" role="alert">
                {error}
              </div>
            )}

            <div className="d-flex flex-column form-background gap-1">
              {/* Email Input */}
              <div className="form-group mt-2 text-start">
                <label htmlFor="emailInput" className="form-label">Email</label>
                <input
                  type="email"
                  className="form-control custom-input"
                  id="emailInput"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              {/* Password Input */}
              <div className="form-group text-start mt-1">
                <label htmlFor="passwordInput" className="form-label">Password</label>
                <input
                  type="password"
                  className="form-control custom-input"
                  id="passwordInput"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                {/* <div className="text-end mt-2">
                  <a href="#" className="forgot-password-link">Forgot password?</a>
                </div> */}
              </div>

              {/* Sign In Button */}
              <button type="submit" className="btn btn-primary btn-sign-in mt-4">
                Sign In
              </button>

              {/* OR Separator */}
              {/* <div className="or-separator my-3 d-flex align-items-center justify-content-center">
                <span className="line"></span>
                <span className="or-text px-2">or</span>
                <span className="line"></span>
              </div> */}

            </div>
          </form>
        </div>

        {/* Don't have an account? Sign up */}
        <p className="signup-text mt-3">
          Don't have an account? <Link to="/auth/Signup" >Register</Link>
        </p>

        {/* Terms and Privacy Policy */}
        {/* <p className="terms-privacy-text px-3 mt-3">
          By signing in, you agree to our Terms of Service <br />
          and Privacy Policy
        </p> */}
      </div>
    </div>
  );
}