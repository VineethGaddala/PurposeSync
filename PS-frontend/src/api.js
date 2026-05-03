import axios from 'axios';

// Create an Axios instance with a base URL.
// All requests made with this instance will be prefixed with this URL.
const api = axios.create({
  baseURL: import.meta.env.VITE_SERVER_URL || 'http://localhost:3000', // Your backend server URL
});

/**
 * Use an interceptor to dynamically add the Authorization header to requests.
 * This function is called before every request is sent.
 */
api.interceptors.request.use( // intercept ( catch ) outgoing requests
  (config) => { // config is the object that contains every detail about the request being made
    const token = localStorage.getItem('token');
    if (token) {
      // If a token exists, add it to the Authorization header.
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config; // Return the modified config
  },
  (error) => {
    // Handle request errors
    return Promise.reject(error);
  }
);

export default api;

