// src/services/axios.js
import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://localhost:7239';

// Create axios instance
const axiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    // Add authorization token if available
    const token = localStorage.getItem('jwtToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
// In your axios.js file, update the error interceptor:
axiosInstance.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error('Axios request failed:', error);
    
    // Extract error message
    let errorMessage = 'Request failed';
    
    if (error.response) {
      // Server responded with error
      const status = error.response.status;
      
      if (status === 400) {
        // Bad request - show more specific message
        errorMessage = error.response.data?.message || 
                      error.response.data?.error || 
                      'Bad request. Please check your input.';
      } else if (status === 401) {
        errorMessage = 'Unauthorized. Please log in again.';
      } else if (status === 403) {
        errorMessage = 'Access forbidden';
      } else if (status === 404) {
        errorMessage = 'Resource not found';
      } else if (status >= 500) {
        errorMessage = 'Server error. Please try again later.';
      } else {
        errorMessage = error.response.data?.message || 
                      error.response.data?.error || 
                      error.response.data ||
                      `Request failed (${status})`;
      }
    } else if (error.request) {
      // Request made but no response
      errorMessage = 'No response from server. Check your connection.';
    } else {
      // Error setting up request
      errorMessage = error.message;
    }
    
    throw new Error(errorMessage);
  }
);

// Export axios instance for direct use
export default axiosInstance;

// Export a custom request function for backward compatibility
export const axiosRequest = async (path, options = {}) => {
  const config = {
    url: path,
    method: options.method || 'GET',
    ...options,
  };

  return axiosInstance(config);
};