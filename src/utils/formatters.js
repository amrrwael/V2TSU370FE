import  { getEventTypeString } from './eventTypeUtils.js';
export const formatDate = (dateString, options = {}) => {
  const date = new Date(dateString);
  const defaultOptions = { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  };
  
  return date.toLocaleDateString('en-US', { ...defaultOptions, ...options });
};

export const formatTime = (timeString) => {
  if (!timeString) return '';
  // Convert HH:mm:ss to HH:mm if needed
  return timeString.split(':').slice(0, 2).join(':');
};

export const truncateText = (text, maxLength = 100) => {
  if (!text) return '';
  return text.length <= maxLength ? text : `${text.substring(0, maxLength)}...`;
};

// src/utils/validation.js
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password) => {
  return password.length >= 6;
};

export const validateEventForm = (formData) => {
  const errors = {};
  
  if (!formData.title?.trim()) {
    errors.title = 'Event title is required';
  }
  
  if (!formData.startDate) {
    errors.startDate = 'Start date is required';
  }
  
  if (!formData.startTime) {
    errors.startTime = 'Start time is required';
  }
  
  if (!formData.endTime) {
    errors.endTime = 'End time is required';
  }
  
  return errors;
};

export const formatEventType = (type) => {
  if (typeof type === 'number') {
    return getEventTypeString(type);
  }
  
  // Handle string values
  const typeMap = {
    'Regular': 'Regular Event',
    'SpeakingEvent': 'Speaking Event',
    'MasterClass': 'Master Class',
    'SportClubEvent': 'Sport Club Event',
    '0': 'Regular Event',
    '1': 'Speaking Event',
    '2': 'Master Class',
    '3': 'Sport Club Event'
  };
  
  return typeMap[type] || type;
};