import React, { useEffect, useState, useCallback, useRef } from 'react';
import { apiFetch } from '../../Services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import MarkdownEditor, { MarkdownRenderer } from '../../components/common/MarkdownEditor.jsx';
import { truncateText } from '../../utils/formatters.js';
import { useNavigate } from 'react-router-dom';
import '../../styles/MyEventsProposals.css';
import ImageUploader from '../../components/common/ImageUploader.jsx';
import YandexMap from '../../components/common/YandexMap.jsx';
import { EventCard } from '../../components/events/EventCard.jsx';
import { eventTypeOptions, getEventTypeEnum, getEventTypeString } from '../../utils/eventTypeUtils';

// SVG Icons
const Icons = {
  Calendar: () => (
    <svg className="meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
      <line x1="16" y1="2" x2="16" y2="6"></line>
      <line x1="8" y1="2" x2="8" y2="6"></line>
      <line x1="3" y1="10" x2="21" y2="10"></line>
    </svg>
  ),
  Clock: () => (
    <svg className="meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10"></circle>
      <polyline points="12 6 12 12 16 14"></polyline>
    </svg>
  ),
  Location: () => (
    <svg className="meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
      <circle cx="12" cy="10" r="3"></circle>
    </svg>
  ),
  User: () => (
    <svg className="meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
      <circle cx="12" cy="7" r="4"></circle>
    </svg>
  ),
  Plus: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 5v14M5 12h14" />
    </svg>
  ),
  Refresh: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
    </svg>
  ),
  Search: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="8"></circle>
      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>
  ),
  X: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  ),
  Tag: () => (
    <svg className="tag-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path>
      <line x1="7" y1="7" x2="7.01" y2="7"></line>
    </svg>
  ),
  Close: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  ),
  RefreshSmall: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M23 4v6h-6"></path>
      <path d="M1 20v-6h6"></path>
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10"></path>
      <path d="M20.49 15a9 9 0 0 1-14.85 3.36L1 14"></path>
    </svg>
  ),
  Settings: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="3"></circle>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
    </svg>
  )
};

export default function MyEventsProposals() {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  
  // State for active tab (Proposals or My Events)
  const [activeMainTab, setActiveMainTab] = useState('proposals');
  
  // States for Proposals Tab
  const [proposals, setProposals] = useState([]);
  const [filteredProposals, setFilteredProposals] = useState([]);
  const [proposalLoading, setProposalLoading] = useState(true);
  const [proposalError, setProposalError] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  
  // Event proposal form state - updated to include type and tags
  const [proposalFormData, setProposalFormData] = useState({
    title: '',
    description: '',
    startDate: '',
    startTime: '',
    endTime: '',
    latitude: '',
    longitude: '',
    address: '',
    enableQrCheckIn: false,
    enableVolunteering: false,
    enableAttendeeRequests: false,
    volunteerSurveyQuestions: [''],
    attendeeSurveyQuestions: [''],
    coverImage: null,
    coverImageType: null,
    type: 'Regular', // Default event type
    tags: [], // Array of tag strings
    speakerName: '',
    speakerDescription: ''
  });
  
  // Tag search state
  const [tagSearch, setTagSearch] = useState({
    query: '',
    suggestions: [],
    loading: false,
    showDropdown: false
  });

  // Event type suggestions
  const [tagSuggestions, setTagSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  
  const [searchAddress, setSearchAddress] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [proposalStatusTab, setProposalStatusTab] = useState('all');
  
  // States for My Events Tab
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [eventsError, setEventsError] = useState('');

  // Ref for tag search input
  const tagInputRef = useRef(null);
  const suggestionsRef = useRef(null);

  const handleProposalImageSelect = (imageData) => {
    if (imageData) {
      setProposalFormData(prev => ({
        ...prev,
        coverImage: imageData.image,
        coverImageType: imageData.type
      }));
    } else {
      setProposalFormData(prev => ({
        ...prev,
        coverImage: null,
        coverImageType: null
      }));
    }
  };
  
  // Fetch proposals when status tab changes
  useEffect(() => {
    if (activeMainTab === 'proposals') {
      fetchProposals();
    }
  }, [token, proposalStatusTab, activeMainTab]);
  
  // Filter proposals based on status tab
  useEffect(() => {
    if (!proposals.length) {
      setFilteredProposals([]);
      return;
    }
    
    switch (proposalStatusTab) {
      case 'approved':
        setFilteredProposals(proposals.filter(p => p.status === 'Approved'));
        break;
      case 'rejected':
        setFilteredProposals(proposals.filter(p => p.status === 'Rejected'));
        break;
      case 'pending':
        setFilteredProposals(proposals.filter(p => p.status === 'Pending'));
        break;
      default:
        setFilteredProposals(proposals);
    }
  }, [proposals, proposalStatusTab]);
  
  // Fetch tag suggestions for the selected event type
  useEffect(() => {
    const fetchTagSuggestions = async () => {
      if (!proposalFormData.type) return;
      
      try {
        setLoadingSuggestions(true);
        const suggestions = await apiFetch(`/api/Tag/suggest/${proposalFormData.type}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setTagSuggestions(Array.isArray(suggestions) ? suggestions : []);
      } catch (err) {
        console.error('Failed to fetch tag suggestions:', err);
      } finally {
        setLoadingSuggestions(false);
      }
    };

    if (showCreateForm && proposalFormData.type) {
      fetchTagSuggestions();
    }
  }, [proposalFormData.type, token, showCreateForm]);

  useEffect(() => {
    // Close dropdown when clicking outside
    const handleClickOutside = (event) => {
      if (tagInputRef.current && !tagInputRef.current.contains(event.target) &&
          suggestionsRef.current && !suggestionsRef.current.contains(event.target)) {
        setTagSearch(prev => ({ ...prev, showDropdown: false }));
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch all proposals
  const fetchProposals = useCallback(async () => {
    try {
      setProposalLoading(true);
      setProposalError('');
      
      const data = await apiFetch('/api/EventProposal', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setProposals(Array.isArray(data) ? data : []);
    } catch (err) {
      setProposalError(err.message || 'Failed to load proposals');
    } finally {
      setProposalLoading(false);
    }
  }, [token]);

  // Fetch user's created events (from approved proposals)
  const fetchUserEvents = useCallback(async () => {
    try {
      setEventsLoading(true);
      setEventsError('');
      
      if (!user || !user.userId || !token) {
        throw new Error('User not authenticated or missing token');
      }
      
      let eventsData = [];
      
      // Try student endpoint first
      const userRole = user.role || 'Student';
      
      if (userRole === 'Student') {
        try {
          eventsData = await apiFetch(`/api/Event/student/${user.userId}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
        } catch (err) {
          console.log('Student endpoint failed, trying alternatives...');
        }
      }
      
      // If no events found from student endpoint or user is admin, try admin endpoint
      if ((userRole === 'Admin' || eventsData.length === 0) && userRole !== 'Student') {
        try {
          eventsData = await apiFetch(`/api/Event/admin/${user.userId}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
        } catch (err) {
          console.log('Admin endpoint failed');
        }
      }
      
      // If still no events found, try generic endpoints
      if (eventsData.length === 0) {
        const endpoints = [
          `/api/Event/user/${user.userId}`,
          `/api/Event/my-events`,
          `/api/Event/from-proposals/${user.userId}`
        ];
        
        for (const endpoint of endpoints) {
          try {
            const response = await apiFetch(endpoint, {
              headers: { Authorization: `Bearer ${token}` }
            });
            
            if (Array.isArray(response) && response.length > 0) {
              eventsData = response;
              break;
            }
          } catch (err) {
            continue;
          }
        }
      }
      
      // If no events found through API, check local approved proposals
      if (eventsData.length === 0 && proposals.length > 0) {
        const approvedProposals = proposals.filter(p => 
          p.status === 'Approved' && 
          (p.studentId === user.userId || p.userId === user.userId)
        );
        
        // Check if any proposals have associated events
        const proposalEvents = [];
        for (const proposal of approvedProposals) {
          if (proposal.eventId) {
            try {
              const event = await apiFetch(`/api/Event/${proposal.eventId}`, {
                headers: { Authorization: `Bearer ${token}` }
              });
              proposalEvents.push(event);
            } catch (err) {
              // Silently skip if event can't be fetched
            }
          }
        }
        
        eventsData = proposalEvents;
      }
      
      setEvents(Array.isArray(eventsData) ? eventsData : []);
      
    } catch (err) {
      console.error('Error in fetchUserEvents:', err);
      setEventsError(err.message || 'Failed to load your events');
    } finally {
      setEventsLoading(false);
    }
  }, [user, token, proposals]);

  // Fetch user's events when tab changes
  useEffect(() => {
    const hasRequiredData = user?.userId && token;
    
    if (activeMainTab === 'myEvents' && hasRequiredData) {
      fetchUserEvents();
    }
  }, [activeMainTab, user, token, fetchUserEvents]);

  // Proposal form handlers
  const handleProposalInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setProposalFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Handle event type change
  const handleEventTypeChange = (eventType) => {
    setProposalFormData(prev => ({
      ...prev,
      type: eventType,
      // Clear speaker info if not MasterClass
      speakerName: eventType === 'MasterClass' ? prev.speakerName : '',
      speakerDescription: eventType === 'MasterClass' ? prev.speakerDescription : ''
    }));
  };

  // Handle location selection from map
  const handleLocationSelect = (locationData) => {
    setProposalFormData(prev => ({
      ...prev,
      latitude: locationData.latitude,
      longitude: locationData.longitude,
      address: locationData.address
    }));
  };

  // Tag search functions
  const handleTagSearch = async (query) => {
    setTagSearch(prev => ({ ...prev, query, loading: true }));
    
    try {
      if (query.length >= 2) {
        const results = await apiFetch(`/api/Tag/search?query=${encodeURIComponent(query)}&limit=10`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setTagSearch(prev => ({ 
          ...prev, 
          suggestions: Array.isArray(results) ? results : [],
          showDropdown: true,
          loading: false
        }));
      } else {
        setTagSearch(prev => ({ 
          ...prev, 
          suggestions: [],
          showDropdown: false,
          loading: false 
        }));
      }
    } catch (err) {
      console.error('Tag search error:', err);
      setTagSearch(prev => ({ 
        ...prev, 
        suggestions: [],
        loading: false 
      }));
    }
  };

  const handleTagSelect = (tag) => {
    const tagName = tag.displayName || tag;
    if (!proposalFormData.tags.includes(tagName)) {
      setProposalFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagName]
      }));
    }
    setTagSearch(prev => ({ 
      ...prev, 
      query: '', 
      suggestions: [], 
      showDropdown: false 
    }));
  };

  const handleRemoveTag = (tagToRemove) => {
    setProposalFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleSuggestionSelect = (suggestion) => {
    handleTagSelect(suggestion.displayName);
  };

  const refreshTagSuggestions = async () => {
    try {
      setLoadingSuggestions(true);
      const suggestions = await apiFetch(`/api/Tag/suggest/${proposalFormData.type}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTagSuggestions(Array.isArray(suggestions) ? suggestions : []);
    } catch (err) {
      console.error('Failed to refresh tag suggestions:', err);
    } finally {
      setLoadingSuggestions(false);
    }
  };

  const handleProposalSubmit = async (e) => {
    e.preventDefault();
    try {
      // Convert time strings to TimeSpan format (HH:mm:ss)
      const formatTime = (timeString) => {
        if (!timeString) return "00:00:00";
        if (timeString.match(/^\d{2}:\d{2}$/)) {
          return `${timeString}:00`;
        }
        return timeString;
      };

      const eventTypeEnum = getEventTypeEnum(proposalFormData.type);

      const proposalData = {
        title: proposalFormData.title,
        description: proposalFormData.description,
        startDate: proposalFormData.startDate,
        startTime: formatTime(proposalFormData.startTime),
        endTime: formatTime(proposalFormData.endTime),
        latitude: proposalFormData.latitude ? parseFloat(proposalFormData.latitude) : null,
        longitude: proposalFormData.longitude ? parseFloat(proposalFormData.longitude) : null,
        address: proposalFormData.address,
        enableQrCheckIn: proposalFormData.enableQrCheckIn,
        enableVolunteering: proposalFormData.enableVolunteering,
        enableAttendeeRequests: proposalFormData.enableAttendeeRequests,
        volunteerSurveyQuestions: proposalFormData.volunteerSurveyQuestions.filter(q => q.trim() !== ''),
        attendeeSurveyQuestions: proposalFormData.attendeeSurveyQuestions.filter(q => q.trim() !== ''),
        coverImage: proposalFormData.coverImage,
        coverImageType: proposalFormData.coverImageType,
        type: eventTypeEnum, // Send enum value
        tags: proposalFormData.tags,
        speakerName: proposalFormData.type === 'MasterClass' ? proposalFormData.speakerName : null,
        speakerDescription: proposalFormData.type === 'MasterClass' ? proposalFormData.speakerDescription : null
      };

      await apiFetch('/api/EventProposal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(proposalData)
      });

      setShowCreateForm(false);
      setProposalFormData({
        title: '',
        description: '',
        startDate: '',
        startTime: '',
        endTime: '',
        latitude: '',
        longitude: '',
        address: '',
        enableQrCheckIn: false,
        enableVolunteering: false,
        enableAttendeeRequests: false,
        volunteerSurveyQuestions: [''],
        attendeeSurveyQuestions: [''],
        coverImage: null,
        coverImageType: null,
        type: 'Regular',
        tags: [],
        speakerName: '',
        speakerDescription: ''
      });
      
      setTagSearch({
        query: '',
        suggestions: [],
        loading: false,
        showDropdown: false
      });
      
      fetchProposals();
    } catch (err) {
      setProposalError(err.message || 'Failed to create proposal');
    }
  };

  const searchLocation = async () => {
    if (!searchAddress.trim()) return;
    
    try {
      const data = await apiFetch(`/api/EventProposal/search-location?query=${encodeURIComponent(searchAddress)}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSearchResults(Array.isArray(data) ? data : []);
    } catch (err) {
      setProposalError(err.message || 'Failed to search location');
    }
  };

  const selectLocation = (result) => {
    setProposalFormData(prev => ({
      ...prev,
      latitude: result.latitude,
      longitude: result.longitude,
      address: result.address
    }));
    setSearchResults([]);
    setSearchAddress('');
  };

  // Volunteer survey question handlers
  const addVolunteerQuestion = () => {
    setProposalFormData(prev => ({
      ...prev,
      volunteerSurveyQuestions: [...prev.volunteerSurveyQuestions, '']
    }));
  };

  const removeVolunteerQuestion = (index) => {
    setProposalFormData(prev => ({
      ...prev,
      volunteerSurveyQuestions: prev.volunteerSurveyQuestions.filter((_, i) => i !== index)
    }));
  };

  const updateVolunteerQuestion = (index, value) => {
    setProposalFormData(prev => {
      const questions = [...prev.volunteerSurveyQuestions];
      questions[index] = value;
      return { ...prev, volunteerSurveyQuestions: questions };
    });
  };

  // Attendee survey question handlers
  const addAttendeeQuestion = () => {
    setProposalFormData(prev => ({
      ...prev,
      attendeeSurveyQuestions: [...prev.attendeeSurveyQuestions, '']
    }));
  };

  const removeAttendeeQuestion = (index) => {
    setProposalFormData(prev => ({
      ...prev,
      attendeeSurveyQuestions: prev.attendeeSurveyQuestions.filter((_, i) => i !== index)
    }));
  };

  const updateAttendeeQuestion = (index, value) => {
    setProposalFormData(prev => {
      const questions = [...prev.attendeeSurveyQuestions];
      questions[index] = value;
      return { ...prev, attendeeSurveyQuestions: questions };
    });
  };

  // Event handlers
  const handleViewEvent = (eventId) => {
    navigate(`/events/${eventId}`);
  };

  const handleManageApplications = (eventId) => {
    navigate(`/events/${eventId}/applications`);
  };

  const handleManageEvent = (eventId) => {
    navigate(`/events/${eventId}/manage`);
  };

  const handleViewQRCode = (eventId) => {
    navigate(`/events/${eventId}/qr-code`);
  };

  // Tab click handler with direct fetch
  const handleMyEventsTabClick = () => {
    setActiveMainTab('myEvents');
    
    // Force fetch immediately
    if (user?.userId && token) {
      fetchUserEvents();
    }
  };

  // Calculate counts for each status tab
  const getStatusCounts = () => {
    const counts = {
      all: proposals.length,
      pending: proposals.filter(p => p.status === 'Pending').length,
      approved: proposals.filter(p => p.status === 'Approved').length,
      rejected: proposals.filter(p => p.status === 'Rejected').length
    };
    return counts;
  };

  const statusCounts = getStatusCounts();

  // Render loading and error states
  if (proposalLoading && activeMainTab === 'proposals') return (
    <div className="loading-container">
      <div className="loading-spinner"></div>
      <p className="loading-text">Loading proposals...</p>
    </div>
  );
  
  if (eventsLoading && activeMainTab === 'myEvents') return (
    <div className="loading-container">
      <div className="loading-spinner"></div>
      <p className="loading-text">Loading your events...</p>
    </div>
  );
  
  if (proposalError && activeMainTab === 'proposals') return <div className="error-container">{proposalError}</div>;
  if (eventsError && activeMainTab === 'myEvents') return <div className="error-container">{eventsError}</div>;

  return (
    <div className="my-events-proposals-page">
      <div className="page-header">
        <h2>My Events & Proposals</h2>
      </div>

      {/* Main Tabs */}
      <div className="main-tabs">
        <button 
          className={activeMainTab === 'proposals' ? 'active' : ''}
          onClick={() => setActiveMainTab('proposals')}
        >
          Event Proposals
        </button>
        <button 
          className={activeMainTab === 'myEvents' ? 'active' : ''}
          onClick={handleMyEventsTabClick}
        >
          My Events
        </button>
      </div>

      {/* Proposals Tab Content */}
      {activeMainTab === 'proposals' && (
        <div className="proposals-tab">
          {/* Show create button only for students (or if role is undefined) */}
          {(user?.role === 'Student' || !user?.role) && (
            <div className="proposals-header">
              <button 
                className="button primary"
                onClick={() => setShowCreateForm(!showCreateForm)}
              >
                <Icons.Plus /> {showCreateForm ? 'Cancel' : 'Create New Proposal'}
              </button>
            </div>
          )}

          {/* Status Filter Tabs */}
          <div className="status-tabs">
            <button 
              className={proposalStatusTab === 'all' ? 'active' : ''}
              onClick={() => setProposalStatusTab('all')}
            >
              All Proposals ({statusCounts.all})
            </button>
            <button 
              className={proposalStatusTab === 'pending' ? 'active' : ''}
              onClick={() => setProposalStatusTab('pending')}
            >
              Pending ({statusCounts.pending})
            </button>
            <button 
              className={proposalStatusTab === 'approved' ? 'active' : ''}
              onClick={() => setProposalStatusTab('approved')}
            >
              Approved ({statusCounts.approved})
            </button>
            <button 
              className={proposalStatusTab === 'rejected' ? 'active' : ''}
              onClick={() => setProposalStatusTab('rejected')}
            >
              Rejected ({statusCounts.rejected})
            </button>
          </div>

          {/* Create Proposal Form */}
          {showCreateForm && (
            <div className="proposal-form-container">
              <h3>Create Event Proposal</h3>
              <form onSubmit={handleProposalSubmit} className="proposal-form">
                <div className="form-group">
                  <label htmlFor="title">Event Title *</label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    value={proposalFormData.title}
                    onChange={handleProposalInputChange}
                    required
                    placeholder="Enter event title"
                  />
                </div>

                {/* Event Type Selection */}
                <div className="event-type-selector">
                  <label>Event Type:</label>
                  <div className="event-type-options">
                    {eventTypeOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        className={`event-type-option ${proposalFormData.type === option.value ? 'selected' : ''}`}
                        onClick={() => handleEventTypeChange(option.value)}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                  <div className="event-type-description">
                    {eventTypeOptions.find(opt => opt.value === proposalFormData.type)?.description}
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="description">Description</label>
                  <MarkdownEditor
                    value={proposalFormData.description}
                    onChange={(value) =>
                      setProposalFormData((prev) => ({ ...prev, description: value }))
                    }
                  />
                </div>

                {/* Speaker Information (only for MasterClass) */}
                {proposalFormData.type === 'MasterClass' && (
                  <div className="speaker-info-section">
                    <h4>Speaker Information</h4>
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="speakerName">Speaker Name:</label>
                        <input
                          type="text"
                          id="speakerName"
                          name="speakerName"
                          value={proposalFormData.speakerName}
                          onChange={handleProposalInputChange}
                          placeholder="Enter speaker name"
                        />
                      </div>
                    </div>
                    <div className="form-group">
                      <label htmlFor="speakerDescription">Speaker Description:</label>
                      <textarea
                        id="speakerDescription"
                        name="speakerDescription"
                        value={proposalFormData.speakerDescription}
                        onChange={handleProposalInputChange}
                        placeholder="Enter speaker bio or description"
                        rows="3"
                      />
                    </div>
                  </div>
                )}

                {/* Tag Selection */}
                <div className="tag-selection-section">
                  <h4>Event Tags</h4>
                  <div className="tag-input-container" ref={tagInputRef}>
                    <input
                      type="text"
                      className="tag-search-input"
                      value={tagSearch.query}
                      onChange={(e) => {
                        setTagSearch(prev => ({ ...prev, query: e.target.value }));
                        handleTagSearch(e.target.value);
                      }}
                      placeholder="Search for tags or type new ones..."
                      onFocus={() => tagSearch.query.length >= 2 && setTagSearch(prev => ({ ...prev, showDropdown: true }))}
                    />
                    <Icons.Search />
                    
                    {/* Tag Suggestions Dropdown */}
                    {tagSearch.showDropdown && tagSearch.suggestions.length > 0 && (
                      <div className="tag-suggestions-dropdown" ref={suggestionsRef}>
                        {tagSearch.loading ? (
                          <div className="tag-search-loading">Searching tags...</div>
                        ) : (
                          tagSearch.suggestions.map((suggestion, index) => (
                            <div
                              key={index}
                              className="tag-suggestion-item"
                              onClick={() => handleTagSelect(suggestion.displayName)}
                            >
                              <span className="tag-suggestion-name">{suggestion.displayName}</span>
                              <div className="tag-suggestion-meta">
                                {suggestion.usageCount > 0 && (
                                  <span className="tag-suggestion-count">{suggestion.usageCount}</span>
                                )}
                                {suggestion.isExisting ? (
                                  <span className="tag-suggestion-existing">Existing</span>
                                ) : (
                                  <span className="tag-suggestion-new">New</span>
                                )}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                  
                  {/* Selected Tags */}
                  {proposalFormData.tags.length > 0 && (
                    <div className="selected-tags-container">
                      {proposalFormData.tags.map((tag, index) => (
                        <span key={index} className="selected-tag">
                          <Icons.Tag />
                          {tag}
                          <button
                            type="button"
                            className="remove-tag-button"
                            onClick={() => handleRemoveTag(tag)}
                            title="Remove tag"
                          >
                            <Icons.Close />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                  
                  {/* Tag Suggestions by Event Type */}
                  <div className="tag-suggestions-section">
                    <div className="tag-suggestions-header">
                      <h5>Suggested Tags for {eventTypeOptions.find(opt => opt.value === proposalFormData.type)?.label}:</h5>
                      <button
                        type="button"
                        className="refresh-suggestions-button"
                        onClick={refreshTagSuggestions}
                        disabled={loadingSuggestions}
                      >
                        <Icons.RefreshSmall /> Refresh
                      </button>
                    </div>
                    {loadingSuggestions ? (
                      <div className="tag-search-loading">Loading suggestions...</div>
                    ) : tagSuggestions.length > 0 ? (
                      <div className="tag-suggestions-grid">
                        {tagSuggestions.map((suggestion, index) => (
                          <button
                            key={index}
                            type="button"
                            className={`tag-suggestion-chip ${proposalFormData.tags.includes(suggestion.displayName) ? 'selected' : ''}`}
                            onClick={() => handleSuggestionSelect(suggestion)}
                          >
                            {suggestion.displayName}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="no-suggestions">
                        No tag suggestions available for this event type.
                      </div>
                    )}
                  </div>
                </div>

                <div className="form-section">
                  <h4>Event Cover Image (Optional)</h4>
                  <ImageUploader 
                    onImageSelect={handleProposalImageSelect}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="startDate">Start Date *</label>
                    <input
                      type="date"
                      id="startDate"
                      name="startDate"
                      value={proposalFormData.startDate}
                      onChange={handleProposalInputChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="startTime">Start Time *</label>
                    <input
                      type="time"
                      id="startTime"
                      name="startTime"
                      value={proposalFormData.startTime}
                      onChange={handleProposalInputChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="endTime">End Time *</label>
                    <input
                      type="time"
                      id="endTime"
                      name="endTime"
                      value={proposalFormData.endTime}
                      onChange={handleProposalInputChange}
                      required
                    />
                  </div>
                </div>

                {/* Location Section with Yandex Map */}
                <div className="form-section">
                  <h4>Event Location</h4>
                  
                  {/* Yandex Map Component */}
                  <YandexMap 
                    onLocationSelect={handleLocationSelect}
                    initialLatitude={proposalFormData.latitude}
                    initialLongitude={proposalFormData.longitude}
                    initialAddress={proposalFormData.address}
                    height="350px"
                    mapId="proposal-map"
                  />

                  {/* Alternative location search (optional) */}
                  <div className="form-group">
                    <label>Alternative Location Search</label>
                    <div className="location-search">
                      <input
                        type="text"
                        value={searchAddress}
                        onChange={(e) => setSearchAddress(e.target.value)}
                        placeholder="Search for location by address"
                      />
                      <button type="button" onClick={searchLocation} className="button secondary">
                        <Icons.Search /> Search
                      </button>
                    </div>
                    {searchResults.length > 0 && (
                      <div className="search-results">
                        {searchResults.map((result, index) => (
                          <div 
                            key={index} 
                            className="search-result-item"
                            onClick={() => selectLocation(result)}
                          >
                            {result.address}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="form-checkboxes">
                  <div className="checkbox-group">
                    <input
                      type="checkbox"
                      id="enableQrCheckIn"
                      name="enableQrCheckIn"
                      checked={proposalFormData.enableQrCheckIn}
                      onChange={handleProposalInputChange}
                    />
                    <label htmlFor="enableQrCheckIn">Enable QR Check-In</label>
                  </div>

                  <div className="checkbox-group">
                    <input
                      type="checkbox"
                      id="enableVolunteering"
                      name="enableVolunteering"
                      checked={proposalFormData.enableVolunteering}
                      onChange={handleProposalInputChange}
                    />
                    <label htmlFor="enableVolunteering">Enable Volunteering</label>
                  </div>

                  <div className="checkbox-group">
                    <input
                      type="checkbox"
                      id="enableAttendeeRequests"
                      name="enableAttendeeRequests"
                      checked={proposalFormData.enableAttendeeRequests}
                      onChange={handleProposalInputChange}
                    />
                    <label htmlFor="enableAttendeeRequests">Enable Attendee Requests</label>
                  </div>
                </div>

                {/* Volunteer Survey Questions */}
                {proposalFormData.enableVolunteering && (
                  <div className="form-section">
                    <h4>Volunteer Survey Questions</h4>
                    {proposalFormData.volunteerSurveyQuestions.map((question, index) => (
                      <div key={index} className="survey-question">
                        <input
                          type="text"
                          value={question}
                          onChange={(e) => updateVolunteerQuestion(index, e.target.value)}
                          placeholder="Enter survey question"
                        />
                        <button 
                          type="button" 
                          onClick={() => removeVolunteerQuestion(index)}
                          disabled={proposalFormData.volunteerSurveyQuestions.length <= 1}
                        >
                          <Icons.X />
                        </button>
                      </div>
                    ))}
                    <button type="button" onClick={addVolunteerQuestion} className="button secondary">
                      <Icons.Plus /> Add Question
                    </button>
                  </div>
                )}

                {/* Attendee Survey Questions */}
                {proposalFormData.enableAttendeeRequests && (
                  <div className="form-section">
                    <h4>Attendee Survey Questions</h4>
                    {proposalFormData.attendeeSurveyQuestions.map((question, index) => (
                      <div key={index} className="survey-question">
                        <input
                          type="text"
                          value={question}
                          onChange={(e) => updateAttendeeQuestion(index, e.target.value)}
                          placeholder="Enter survey question"
                        />
                        <button 
                          type="button" 
                          onClick={() => removeAttendeeQuestion(index)}
                          disabled={proposalFormData.attendeeSurveyQuestions.length <= 1}
                        >
                          <Icons.X />
                        </button>
                      </div>
                    ))}
                    <button type="button" onClick={addAttendeeQuestion} className="button secondary">
                      <Icons.Plus /> Add Question
                    </button>
                  </div>
                )}

                <div className="form-actions">
                  <button type="button" onClick={() => setShowCreateForm(false)} className="button secondary">
                    Cancel
                  </button>
                  <button type="submit" className="button primary">
                    Submit Proposal
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Proposals List */}
          <div className="proposals-list">
            <h3>Proposals {proposalStatusTab !== 'all' && `(${proposalStatusTab})`}</h3>
            {filteredProposals.length === 0 ? (
              <div className="no-proposals">
                <p>No {proposalStatusTab !== 'all' ? proposalStatusTab : ''} event proposals found.</p>
              </div>
            ) : (
              <div className="proposals-grid">
                {filteredProposals.map((proposal) => (
                  <div key={proposal.eventProposalId} className="proposal-card">
                    <div className="proposal-header">
                      <h4 className="text-truncate">{proposal.title}</h4>
                      <span className={`badge ${proposal.status?.toLowerCase()}`}>
                        {proposal.status}
                      </span>
                    </div>
                    
                    {/* Event Type Badge */}
                    {proposal.type && (
                      <div className="proposal-type-badge">
                        <span className="chip">{getEventTypeString(proposal.type)}</span>
                      </div>
                    )}
                    
                    <div className="event-card-description">
                      <MarkdownRenderer text={truncateText(proposal.description, 100)} />
                    </div>
                    
                    {/* Proposal Tags */}
                    {proposal.tags && proposal.tags.length > 0 && (
                      <div className="proposal-tags">
                        <div className="tags-truncated">
                          {proposal.tags.slice(0, 3).map((tag, index) => (
                            <span key={index} className="chip" title={tag}>
                              {tag}
                            </span>
                          ))}
                          {proposal.tags.length > 3 && (
                            <span className="chip">+{proposal.tags.length - 3} more</span>
                          )}
                        </div>
                      </div>
                    )}
                    
                    <div className="proposal-details">
                      <div className="detail-item">
                        <strong>Date:</strong> {new Date(proposal.startDate).toLocaleDateString()}
                      </div>
                      <div className="detail-item">
                        <strong>Time:</strong> {proposal.startTime} - {proposal.endTime}
                      </div>
                      {proposal.address && (
                        <div className="detail-item text-truncate">
                          <strong>Location:</strong> {proposal.address}
                        </div>
                      )}
                    </div>
                    
                    <div className="proposal-features">
                      {proposal.enableQrCheckIn && <span className="chip">QR Check-In</span>}
                      {proposal.enableVolunteering && <span className="chip">Volunteering</span>}
                      {proposal.enableAttendeeRequests && <span className="chip">Attendee Requests</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* My Events Tab Content */}
      {activeMainTab === 'myEvents' && (
        <div className="my-events-tab">
          <div className="events-header">
            <h3>My Created Events</h3>
            <p>Manage events created from your approved proposals</p>
            <button 
              className="button secondary"
              onClick={fetchUserEvents}
              disabled={eventsLoading}
            >
              <Icons.Refresh /> {eventsLoading ? 'Loading...' : 'Refresh Events'}
            </button>
          </div>
          
          {events.length === 0 ? (
            <div className="no-events">
              <p>You haven't created any events yet.</p>
              {(!user?.role || user?.role === 'Student') && (
                <p>Submit a proposal first, and once approved, your event will appear here.</p>
              )}
            </div>
          ) : (
            <div className="events-grid">
              {events.map(event => (
                <div key={event.eventId} className="event-card">
                  <div className="event-card-header">
                    {event.coverImage && (
                      <img 
                        src={`data:${event.coverImageType};base64,${event.coverImage}`} 
                        alt={event.title}
                        className="event-cover-image"
                      />
                    )}
                    <div className="event-header-content">
                      <h4 className="text-truncate">{event.title}</h4>
                      <div className="event-meta-badges">
                        {event.type && (
                          <span className="chip event-type-chip">
                            {getEventTypeString(event.type)}
                          </span>
                        )}
                        <span className={`badge ${event.status?.toLowerCase() || 'active'}`}>
                          {event.status || 'Active'}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="event-card-description">
                    <MarkdownRenderer text={truncateText(event.description, 100)} />
                  </div>
                  
                  {event.tags && event.tags.length > 0 && (
                    <div className="event-tags">
                      <div className="tags-truncated">
                        {event.tags.slice(0, 3).map((tag, index) => (
                          <span key={index} className="chip" title={tag}>
                            {tag}
                          </span>
                        ))}
                        {event.tags.length > 3 && (
                          <span className="chip">+{event.tags.length - 3} more</span>
                        )}
                      </div>
                    </div>
                  )}
                  
                  <div className="event-details">
                    <div className="detail-item">
                      <Icons.Calendar />
                      <span>{new Date(event.startDate).toLocaleDateString()}</span>
                    </div>
                    <div className="detail-item">
                      <Icons.Clock />
                      <span>{event.startTime} - {event.endTime}</span>
                    </div>
                    {event.address && (
                      <div className="detail-item">
                        <Icons.Location />
                        <span className="text-truncate">{event.address}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="event-features">
                    {event.enableQrCheckIn && <span className="chip">QR Check-In</span>}
                    {event.enableVolunteering && <span className="chip">Volunteering</span>}
                    {event.enableAttendeeRequests && <span className="chip">Attendee Requests</span>}
                  </div>
                  
                  <div className="event-actions">
                    <button 
                      className="button secondary"
                      onClick={() => handleViewEvent(event.eventId)}
                    >
                      View Details
                    </button>
                    <button 
                      className="button primary"
                      onClick={() => handleManageEvent(event.eventId)}
                    >
                      <Icons.Settings /> Manage Event
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}