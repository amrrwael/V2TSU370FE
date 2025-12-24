import React, { useState, useEffect, useRef } from 'react';
import { apiFetch } from '../../Services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import MarkdownEditor from '../../components/common/MarkdownEditor.jsx';
import AchievementManager from '../../components/admin/AchievementManager.jsx';
import ShopItemManager from '../../components/admin/ShopItemManager.jsx';
import ImageUploader from '../../components/common/ImageUploader.jsx';
import FeaturedEventsManager from '../../components/admin/FeaturedEventsManager.jsx';
import YandexMap from '../../components/common/YandexMap.jsx'; 
import { hasAnyRole, canManageEvents, canManageAchievements, canManageShop, canManageUsers, canManageProposals } from '../../utils/roleUtils';
import UserManagementDashboard from '../../components/admin/UserManagementDashboard.jsx';
import EventSearch from '../../components/admin/EventSearch.jsx';
import { formatEventType } from '../../utils/formatters.js';
import '../../styles/AdminDashboard.css';
import { eventTypeOptions, getEventTypeEnum } from '../../utils/eventTypeUtils';

// SVG Icons matching EventCard style
const Icons = {
  Calendar: () => (
    <svg className="admin-meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
      <line x1="16" y1="2" x2="16" y2="6"></line>
      <line x1="8" y1="2" x2="8" y2="6"></line>
      <line x1="3" y1="10" x2="21" y2="10"></line>
    </svg>
  ),
  Clock: () => (
    <svg className="admin-meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10"></circle>
      <polyline points="12 6 12 12 16 14"></polyline>
    </svg>
  ),
  MapPin: () => (
    <svg className="admin-meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
      <circle cx="12" cy="10" r="3"></circle>
    </svg>
  ),
  QR: () => (
    <svg className="admin-feature-tag-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
      <rect x="7" y="7" width="3" height="3"></rect>
      <rect x="14" y="7" width="3" height="3"></rect>
      <rect x="7" y="14" width="3" height="3"></rect>
      <rect x="14" y="14" width="3" height="3"></rect>
    </svg>
  ),
  Featured: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
    </svg>
  ),
  Volunteer: () => (
    <svg className="admin-feature-tag-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
      <circle cx="9" cy="7" r="4"></circle>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
      <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
    </svg>
  ),
  Coins: () => (
    <svg className="admin-feature-tag-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9"></circle>
      <path d="M9 9h.01"></path>
      <path d="M15 9h.01"></path>
      <path d="M9 15h6"></path>
      <path d="M12 12h.01"></path>
    </svg>
  ),
  Tag: () => (
    <svg className="tag-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path>
      <line x1="7" y1="7" x2="7.01" y2="7"></line>
    </svg>
  ),
  Search: () => (
    <svg className="tag-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="8"></circle>
      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>
  ),
  Close: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  ),
  Refresh: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M23 4v6h-6"></path>
      <path d="M1 20v-6h6"></path>
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10"></path>
      <path d="M20.49 15a9 9 0 0 1-14.85 3.36L1 14"></path>
    </svg>
  ),
  User: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
      <circle cx="12" cy="7" r="4"></circle>
    </svg>
  )
};

export default function AdminDashboard() {
  const { token, user } = useAuth();
  const [activeTab, setActiveTab] = useState('events');
  const [events, setEvents] = useState([]);
  const [shopItems, setShopItems] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [proposals, setProposals] = useState([]);
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [isSliderEnabled, setIsSliderEnabled] = useState(true);

  // Event form state - updated to include type and tags
  const [eventForm, setEventForm] = useState({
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
    enableCoinReward: false,
    coinRewardAmount: 0,
    volunteerSurveyQuestions: [''],
    attendeeSurveyQuestions: [''],
    coverImage: null,
    coverImageType: null,
    type: 'Regular',
    tags: [],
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

  // Shop item form state
  const [shopItemForm, setShopItemForm] = useState({
    name: '',
    description: '',
    price: 0,
    quantity: 0,
    imageUrl: ''
  });

  // Achievement form state
  const [achievementForm, setAchievementForm] = useState({
    name: '',
    description: '',
    imageUrl: '',
    type: 'EventAttendance',
    requiredCount: 1,
    requiredEventId: '',
    requiredCoinBalance: 0,
    isActive: true
  });

  // Coin management state
  const [coinOperation, setCoinOperation] = useState({
    userId: '',
    amount: 0,
    description: ''
  });
  const [operationType, setOperationType] = useState('add');

  // Ref for tag search input
  const tagInputRef = useRef(null);
  const suggestionsRef = useRef(null);

  useEffect(() => {
    if (user && !hasAnyRole(user, ['SuperAdmin', 'AdminEvent', 'AdminAchievement', 'AdminShop', 'AdminUser', 'EventManager'])) {
      setError('Access denied. Admin privileges required.');
      return;
    }
    
    fetchDashboardData();
  }, [user]);

  useEffect(() => {
    // Fetch tag suggestions for the selected event type
    const fetchTagSuggestions = async () => {
      if (!eventForm.type) return;
      
      try {
        setLoadingSuggestions(true);
        const suggestions = await apiFetch(`/api/Tag/suggest/${eventForm.type}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setTagSuggestions(Array.isArray(suggestions) ? suggestions : []);
      } catch (err) {
        console.error('Failed to fetch tag suggestions:', err);
      } finally {
        setLoadingSuggestions(false);
      }
    };

    fetchTagSuggestions();
  }, [eventForm.type, token]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (tagInputRef.current && !tagInputRef.current.contains(event.target) &&
          suggestionsRef.current && !suggestionsRef.current.contains(event.target)) {
        setTagSearch(prev => ({ ...prev, showDropdown: false }));
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // FIXED: Independent fetch calls to prevent one permission error from crashing the whole dashboard
  const fetchDashboardData = async () => {
    setLoading(true);
    
    // 1. Fetch Events (AdminEvent, SuperAdmin, EventManager)
    if (canManageEvents(user)) {
      try {
        const eventsData = await apiFetch('/api/Event', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setEvents(Array.isArray(eventsData) ? eventsData : []);
      } catch (err) {
        console.warn('Failed to load events - user may not have permission', err);
        // Do NOT setError here, just leave events empty
      }
    }
    
    // 2. Fetch Shop (AdminShop, SuperAdmin)
    if (canManageShop(user)) {
      try {
        const shopItemsData = await apiFetch('/api/shop/items', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setShopItems(Array.isArray(shopItemsData) ? shopItemsData : []);
      } catch (err) {
        console.warn('Failed to load shop items', err);
      }
    }
    
    // 3. Fetch Achievements (AdminAchievement, SuperAdmin)
    if (canManageAchievements(user)) {
      try {
        const achievementsData = await apiFetch('/api/Achievement', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setAchievements(Array.isArray(achievementsData) ? achievementsData : []);
      } catch (err) {
        console.warn('Failed to load achievements', err);
      }
    }
    
    // 4. Fetch Proposals (EventManager, SuperAdmin)
    if (canManageProposals(user)) {
      try {
        const proposalsData = await apiFetch('/api/EventProposal', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setProposals(Array.isArray(proposalsData) ? proposalsData : []);
      } catch (err) {
        console.error('Failed to load proposals', err);
        // Only set global error if this was the MAIN purpose of the user
        if (!canManageEvents(user)) setError('Failed to load proposals');
      }
    }

        if (canManageEvents(user)) {
      try {
        const featuredData = await apiFetch('/api/Event/featured', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setFeaturedEvents(Array.isArray(featuredData) ? featuredData : []);
      } catch (err) {
        console.warn('Failed to load featured events', err);
      }
    }

    setLoading(false);
  };

  const handleImageSelect = (imageData) => {
    if (imageData) {
      setEventForm(prev => ({
        ...prev,
        coverImage: imageData.image,
        coverImageType: imageData.type
      }));
    } else {
      setEventForm(prev => ({
        ...prev,
        coverImage: null,
        coverImageType: null
      }));
    }
  };

  const handleLocationSelect = (locationData) => {
    setEventForm(prev => ({
      ...prev,
      latitude: locationData.latitude,
      longitude: locationData.longitude,
      address: locationData.address
    }));
  };

  const handleEventFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEventForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleEventTypeChange = (eventType) => {
    setEventForm(prev => ({
      ...prev,
      type: eventType,
      speakerName: eventType === 'MasterClass' ? prev.speakerName : '',
      speakerDescription: eventType === 'MasterClass' ? prev.speakerDescription : ''
    }));
  };

  const handleShopItemFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setShopItemForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleAchievementFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setAchievementForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleCoinOperationChange = (e) => {
    const { name, value } = e.target;
    setCoinOperation(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const addVolunteerQuestion = () => {
    setEventForm(prev => ({
      ...prev,
      volunteerSurveyQuestions: [...prev.volunteerSurveyQuestions, '']
    }));
  };

  const removeVolunteerQuestion = (index) => {
    setEventForm(prev => ({
      ...prev,
      volunteerSurveyQuestions: prev.volunteerSurveyQuestions.filter((_, i) => i !== index)
    }));
  };

  const updateVolunteerQuestion = (index, value) => {
    setEventForm(prev => {
      const questions = [...prev.volunteerSurveyQuestions];
      questions[index] = value;
      return { ...prev, volunteerSurveyQuestions: questions };
    });
  };

  const addAttendeeQuestion = () => {
    setEventForm(prev => ({
      ...prev,
      attendeeSurveyQuestions: [...prev.attendeeSurveyQuestions, '']
    }));
  };

  const removeAttendeeQuestion = (index) => {
    setEventForm(prev => ({
      ...prev,
      attendeeSurveyQuestions: prev.attendeeSurveyQuestions.filter((_, i) => i !== index)
    }));
  };

  const updateAttendeeQuestion = (index, value) => {
    setEventForm(prev => {
      const questions = [...prev.attendeeSurveyQuestions];
      questions[index] = value;
      return { ...prev, attendeeSurveyQuestions: questions };
    });
  };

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
    if (!eventForm.tags.includes(tagName)) {
      setEventForm(prev => ({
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
    setEventForm(prev => ({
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
      const suggestions = await apiFetch(`/api/Tag/suggest/${eventForm.type}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTagSuggestions(Array.isArray(suggestions) ? suggestions : []);
    } catch (err) {
      console.error('Failed to refresh tag suggestions:', err);
    } finally {
      setLoadingSuggestions(false);
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    try {
      const eventTypeEnum = getEventTypeEnum(eventForm.type);
      const eventData = {
        title: eventForm.title,
        description: eventForm.description,
        startDate: eventForm.startDate,
        startTime: eventForm.startTime,
        endTime: eventForm.endTime,
        latitude: eventForm.latitude ? parseFloat(eventForm.latitude) : null,
        longitude: eventForm.longitude ? parseFloat(eventForm.longitude) : null,
        address: eventForm.address,
        enableQrCheckIn: eventForm.enableQrCheckIn,
        enableVolunteering: eventForm.enableVolunteering,
        enableAttendeeRequests: eventForm.enableAttendeeRequests,
        enableCoinReward: eventForm.enableCoinReward,
        coinRewardAmount: eventForm.coinRewardAmount,
        volunteerSurveyQuestions: eventForm.volunteerSurveyQuestions.filter(q => q.trim() !== ''),
        attendeeSurveyQuestions: eventForm.attendeeSurveyQuestions.filter(q => q.trim() !== ''),
        speakerName: eventForm.type === 'MasterClass' ? eventForm.speakerName : null,
        speakerDescription: eventForm.type === 'MasterClass' ? eventForm.speakerDescription : null,
        type: eventTypeEnum,
        tags: eventForm.tags,
        coverImage: eventForm.coverImage,
        coverImageType: eventForm.coverImageType
      };

      await apiFetch('/api/Event', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(eventData)
      });

      setEventForm({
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
        enableCoinReward: false,
        coinRewardAmount: 0,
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
      
      fetchDashboardData();
      alert('Event created successfully!');
    } catch (err) {
      setError(err.message || 'Failed to create event');
    }
  };

  const handleCreateShopItem = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/shop/items', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(shopItemForm)
      });

      setShopItemForm({
        name: '',
        description: '',
        price: 0,
        quantity: 0,
        imageUrl: ''
      });
      
      fetchDashboardData();
      alert('Shop item created successfully!');
    } catch (err) {
      setError(err.message || 'Failed to create shop item');
    }
  };

  const handleCreateAchievement = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/Achievement', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(achievementForm)
      });

      setAchievementForm({
        name: '',
        description: '',
        imageUrl: '',
        type: 'EventAttendance',
        requiredCount: 1,
        requiredEventId: '',
        requiredCoinBalance: 0,
        isActive: true
      });
      
      fetchDashboardData();
      alert('Achievement created successfully!');
    } catch (err) {
      setError(err.message || 'Failed to create achievement');
    }
  };

  const handleCoinOperation = async (e) => {
    e.preventDefault();
    try {
      const endpoint = operationType === 'add' 
        ? '/api/AdminCoin/add-coins' 
        : '/api/AdminCoin/withdraw-coins';
        
      await apiFetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(coinOperation)
      });

      setCoinOperation({
        userId: '',
        amount: 0,
        description: ''
      });
      
      alert(`Coins ${operationType === 'add' ? 'added' : 'withdrawn'} successfully!`);
    } catch (err) {
      setError(err.message || `Failed to ${operationType} coins`);
    }
  };

  const handleApproveProposal = async (proposalId) => {
    try {
      await apiFetch(`/api/EventProposal/${proposalId}/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });
      
      // Refresh only proposals
      const proposalsData = await apiFetch('/api/EventProposal', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProposals(Array.isArray(proposalsData) ? proposalsData : []);
      
      alert('Proposal approved successfully!');
    } catch (err) {
      alert(err.message || 'Failed to approve proposal');
    }
  };

  const handleRejectProposal = async (proposalId) => {
    try {
      await apiFetch(`/api/EventProposal/${proposalId}/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });
      
      // Refresh only proposals
      const proposalsData = await apiFetch('/api/EventProposal', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProposals(Array.isArray(proposalsData) ? proposalsData : []);
      
      alert('Proposal rejected successfully!');
    } catch (err) {
      alert(err.message || 'Failed to reject proposal');
    }
  };

  if (error) return <div className="error">{error}</div>;
  if (!user || !hasAnyRole(user, ['SuperAdmin', 'AdminEvent', 'AdminAchievement', 'AdminShop', 'AdminUser', 'EventManager'])) 
    return <div>Access denied. Admin privileges required.</div>;

  const showEventsTab = canManageEvents(user);
  const showShopTab = canManageShop(user);
  const showAchievementsTab = canManageAchievements(user);
  const showCoinsTab = canManageUsers(user);
  const showUsersTab = canManageUsers(user);
  const showProposalsTab = canManageProposals(user);
  const showFeaturedTab = canManageEvents(user); // Only event managers can manage featured


  const availableTabs = [];
  if (showEventsTab) availableTabs.push('events');
  if (showShopTab) availableTabs.push('shop');
  if (showAchievementsTab) availableTabs.push('achievements');
  if (showCoinsTab) availableTabs.push('coins');
  if (showUsersTab) availableTabs.push('users');
  if (showProposalsTab) availableTabs.push('proposals');
  if (showFeaturedTab) availableTabs.push('featured');


  // Fix: If active tab is not in available tabs, switch to first available
  if (availableTabs.length > 0 && !availableTabs.includes(activeTab)) {
    setActiveTab(availableTabs[0]);
  }

  // Default placeholder image
  const defaultImage = "https://images.unsplash.com/photo-1501281664445-0-1b5e8fba119?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80";

  return (
    <div className="admin-dashboard">
      <h2>Admin Dashboard</h2>
      
      {/* Navigation Tabs */}
      <div className="admin-tabs">
        {showEventsTab && (
          <button 
            className={activeTab === 'events' ? 'active' : ''} 
            onClick={() => setActiveTab('events')}
          >
            Events
          </button>
        )}
        {showShopTab && (
          <button 
            className={activeTab === 'shop' ? 'active' : ''} 
            onClick={() => setActiveTab('shop')}
          >
            Shop
          </button>
        )}
        {showAchievementsTab && (
          <button 
            className={activeTab === 'achievements' ? 'active' : ''} 
            onClick={() => setActiveTab('achievements')}
          >
            Achievements
          </button>
        )}
        {showCoinsTab && (
          <button 
            className={activeTab === 'coins' ? 'active' : ''} 
            onClick={() => setActiveTab('coins')}
          >
            Coin Management
          </button>
        )}
        {showUsersTab && (
          <button 
            className={activeTab === 'users' ? 'active' : ''} 
            onClick={() => setActiveTab('users')}
          >
            User Management
          </button>
        )}
        {showProposalsTab && (
          <button 
            className={activeTab === 'proposals' ? 'active' : ''} 
            onClick={() => setActiveTab('proposals')}
          >
            Event Proposals
          </button>
        )}
        {showFeaturedTab && (
            <button 
              className={activeTab === 'featured' ? 'active' : ''} 
              onClick={() => setActiveTab('featured')}
            >
            Featured Events
            </button>
        )}
      </div>

      {/* Events Tab */}
      {activeTab === 'events' && showEventsTab && (
        <div className="admin-tab-content">
          <h3>Create New Event</h3>
          <form onSubmit={handleCreateEvent} className="admin-form">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="title">Event Title:</label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={eventForm.title}
                  onChange={handleEventFormChange}
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="startDate">Event Date:</label>
                <input
                  type="date"
                  id="startDate"
                  name="startDate"
                  value={eventForm.startDate}
                  onChange={handleEventFormChange}
                  required
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="startTime">Start Time:</label>
                <input
                  type="time"
                  id="startTime"
                  name="startTime"
                  value={eventForm.startTime}
                  onChange={handleEventFormChange}
                  required
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="endTime">End Time:</label>
                <input
                  type="time"
                  id="endTime"
                  name="endTime"
                  value={eventForm.endTime}
                  onChange={handleEventFormChange}
                  required
                />
              </div>
            </div>
            
            <div className="event-type-selector">
              <label>Event Type:</label>
              <div className="event-type-options">
                {eventTypeOptions.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={`event-type-option ${eventForm.type === option.value ? 'selected' : ''}`}
                    onClick={() => handleEventTypeChange(option.value)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              <div className="event-type-description">
                {eventTypeOptions.find(opt => opt.value === eventForm.type)?.description}
              </div>
            </div>
            
            <div className="form-group">
              <label htmlFor="description">Description:</label>
              <div className="markdown-editor-container">
                <MarkdownEditor
                  id="description"
                  value={eventForm.description}
                  onChange={(value) => handleEventFormChange({
                    target: {
                      name: 'description',
                      value: value
                    }
                  })}
                />
              </div>
            </div>
            
            {eventForm.type === 'MasterClass' && (
              <div className="speaker-info-section">
                <h4>Speaker Information</h4>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="speakerName">Speaker Name:</label>
                    <input
                      type="text"
                      id="speakerName"
                      name="speakerName"
                      value={eventForm.speakerName}
                      onChange={handleEventFormChange}
                      placeholder="Enter speaker name"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="speakerDescription">Speaker Description:</label>
                  <textarea
                    id="speakerDescription"
                    name="speakerDescription"
                    value={eventForm.speakerDescription}
                    onChange={handleEventFormChange}
                    placeholder="Enter speaker bio or description"
                    rows="3"
                  />
                </div>
              </div>
            )}
            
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
              
              {eventForm.tags.length > 0 && (
                <div className="selected-tags-container">
                  {eventForm.tags.map((tag, index) => (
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
              
              <div className="tag-suggestions-section">
                <div className="tag-suggestions-header">
                  <h5>Suggested Tags for {eventTypeOptions.find(opt => opt.value === eventForm.type)?.label}:</h5>
                  <button
                    type="button"
                    className="refresh-suggestions-button"
                    onClick={refreshTagSuggestions}
                    disabled={loadingSuggestions}
                  >
                    <Icons.Refresh /> Refresh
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
                        className={`tag-suggestion-chip ${eventForm.tags.includes(suggestion.displayName) ? 'selected' : ''}`}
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
              <h4>Event Location</h4>
              
              <YandexMap 
                onLocationSelect={handleLocationSelect}
                initialLatitude={eventForm.latitude}
                initialLongitude={eventForm.longitude}
                initialAddress={eventForm.address}
                height="400px"
                mapId="admin-map"
              />
            </div>
            
            <div className="form-checkboxes">
              <div className="checkbox-group">
                <input
                  type="checkbox"
                  id="enableQrCheckIn"
                  name="enableQrCheckIn"
                  checked={eventForm.enableQrCheckIn}
                  onChange={handleEventFormChange}
                />
                <label htmlFor="enableQrCheckIn">Enable QR Code Check-in</label>
              </div>
              
              <div className="checkbox-group">
                <input
                  type="checkbox"
                  id="enableVolunteering"
                  name="enableVolunteering"
                  checked={eventForm.enableVolunteering}
                  onChange={handleEventFormChange}
                />
                <label htmlFor="enableVolunteering">Enable Volunteering Applications</label>
              </div>
              
              <div className="checkbox-group">
                <input
                  type="checkbox"
                  id="enableAttendeeRequests"
                  name="enableAttendeeRequests"
                  checked={eventForm.enableAttendeeRequests}
                  onChange={handleEventFormChange}
                />
                <label htmlFor="enableAttendeeRequests">Enable Attendee Requests</label>
              </div>
              
              <div className="checkbox-group">
                <input
                  type="checkbox"
                  id="enableCoinReward"
                  name="enableCoinReward"
                  checked={eventForm.enableCoinReward}
                  onChange={handleEventFormChange}
                />
                <label htmlFor="enableCoinReward">Enable Coin Reward for Volunteers</label>
              </div>
            </div>
            
            {eventForm.enableCoinReward && (
              <div className="form-group">
                <label htmlFor="coinRewardAmount">Coin Reward Amount:</label>
                <input
                  type="number"
                  id="coinRewardAmount"
                  name="coinRewardAmount"
                  value={eventForm.coinRewardAmount}
                  onChange={handleEventFormChange}
                  min="1"
                  required
                />
              </div>
            )}
            
            {eventForm.enableVolunteering && (
              <div className="form-section">
                <h4>Volunteer Survey Questions</h4>
                {eventForm.volunteerSurveyQuestions.map((question, index) => (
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
                      disabled={eventForm.volunteerSurveyQuestions.length <= 1}
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <button type="button" onClick={addVolunteerQuestion}>
                  Add Question
                </button>
              </div>
            )}
            
            {eventForm.enableAttendeeRequests && (
              <div className="form-section">
                <h4>Attendee Survey Questions</h4>
                {eventForm.attendeeSurveyQuestions.map((question, index) => (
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
                      disabled={eventForm.attendeeSurveyQuestions.length <= 1}
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <button type="button" onClick={addAttendeeQuestion}>
                  Add Question
                </button>
              </div>
            )}

            <div className="form-section">
              <h4>Event Cover Image</h4>
              <ImageUploader 
                onImageSelect={handleImageSelect}
              />
            </div>
            
            <button type="submit" className="submit-button">
              Create Event
            </button>
          </form>
          
          <h3>Existing Events</h3>
          <EventSearch 
            onSearchResults={(results) => {
              // Update state with search results
              setEvents(results);
            }}
          />
          {loading ? (
            <div className="loading">Loading events...</div>
          ) : (
            <div className="events-grid">
              {events.map(event => (
                <div key={event.eventId} className="admin-event-card">
                  <div className="admin-event-card-image-container">
                    {event.coverImageUrl ? (
                      <img
                        src={`${import.meta.env.VITE_API_BASE_URL || ''}${event.coverImageUrl}`}
                        alt={event.title}
                        className="admin-event-card-image"
                        onError={(e) => {
                          e.target.src = defaultImage;
                        }}
                      />
                    ) : (
                      <div className="admin-event-card-image-fallback">
                        <Icons.Calendar />
                      </div>
                    )}
                  </div>

                  <div className="admin-event-card-content">
                    <div className="admin-event-card-header">
                      <h3 className="admin-event-card-title text-truncate">{event.title}</h3>
                      {event.status && (
                        <span className="event-status-badge active">
                          {event.status}
                        </span>
                      )}
                    </div>

                    {event.type && (
                      <div className="admin-event-type-badge">
                        <span className="chip">{formatEventType(event.type)}</span>
                      </div>
                    )}

                    <div className="admin-event-card-description">
                      {event.description || "No description provided"}
                    </div>

                    <div className="admin-event-card-meta">
                      <div className="admin-meta-item">
                        <Icons.Calendar />
                        <span>{new Date(event.startDate).toLocaleDateString()}</span>
                      </div>
                      <div className="admin-meta-item">
                        <Icons.Clock />
                        <span>{event.startTime} - {event.endTime}</span>
                      </div>
                      {event.address && (
                        <div className="admin-meta-item">
                          <Icons.MapPin />
                          <span className="text-truncate">{event.address}</span>
                        </div>
                      )}
                    </div>

                    {event.tags && event.tags.length > 0 && (
                      <div className="event-card-tags">
                        <div className="admin-meta-item">
                          <Icons.Tag />
                          <span>Tags:</span>
                        </div>
                        <div className="event-card-tags-truncated">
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

                    <div className="admin-event-card-features">
                      {event.enableQrCheckIn && (
                        <span className="admin-feature-tag">
                          <Icons.QR />
                          QR Check-in
                        </span>
                      )}
                      {event.enableVolunteering && (
                        <span className="admin-feature-tag">
                          <Icons.Volunteer />
                          Volunteer
                        </span>
                      )}
                      {event.enableCoinReward && (
                        <span className="admin-feature-tag">
                          <Icons.Coins />
                          {event.coinRewardAmount || 0} coins
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Shop Tab */}
      {activeTab === 'shop' && showShopTab && (
        <ShopItemManager />
      )}

      {/* Achievements Tab */}
      {activeTab === 'achievements' && showAchievementsTab && (
        <AchievementManager />
      )}

      {/* Coin Management Tab */}
      {activeTab === 'coins' && showCoinsTab && (
        <div className="admin-tab-content">
          <h3>Manage User Coins</h3>
          <form onSubmit={handleCoinOperation} className="admin-form coin-management-form">
            <div className="form-group">
              <label htmlFor="userId">User ID:</label>
              <input
                type="text"
                id="userId"
                name="userId"
                value={coinOperation.userId}
                onChange={handleCoinOperationChange}
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="operationType">Operation:</label>
              <select
                id="operationType"
                value={operationType}
                onChange={(e) => setOperationType(e.target.value)}
              >
                <option value="add">Add Coins</option>
                <option value="withdraw">Withdraw Coins</option>
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="amount">Amount:</label>
              <input
                type="number"
                id="amount"
                name="amount"
                value={coinOperation.amount}
                onChange={handleCoinOperationChange}
                min="1"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="description">Description:</label>
              <input
                type="text"
                id="description"
                name="description"
                value={coinOperation.description}
                onChange={handleCoinOperationChange}
                required
              />
            </div>
            
            <button type="submit" className="submit-button">
              {operationType === 'add' ? 'Add Coins' : 'Withdraw Coins'}
            </button>
          </form>
        </div>
      )}

      {/* User Management Tab */}
      {activeTab === 'users' && showUsersTab && (
        <UserManagementDashboard />
      )}

      {/* Event Proposals Tab */}
      {activeTab === 'proposals' && showProposalsTab && (
        <div className="admin-tab-content">
          <h3>Event Proposals</h3>
          <p>Review and manage event proposals submitted by students.</p>
          
          {loading ? (
            <div className="loading">Loading proposals...</div>
          ) : proposals.length === 0 ? (
            <div className="no-proposals">
              <p>No event proposals found.</p>
            </div>
          ) : (
            <div className="proposals-grid">
              {proposals.map((proposal) => (
                <div key={proposal.eventProposalId} className="proposal-card">
                  <div className="proposal-header">
                    <h4 className="text-truncate">{proposal.title}</h4>
                    <span className={`badge ${proposal.status?.toLowerCase()}`}>
                      {proposal.status}
                    </span>
                  </div>
                  
                  <p className="proposal-description text-truncate-multiline-2">
                    {proposal.description || 'No description provided.'}
                  </p>
                  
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
                  
                  {proposal.status === 'Pending' && (
                    <div className="proposal-actions">
                      <button 
                        className="button success"
                        onClick={() => handleApproveProposal(proposal.eventProposalId)}
                      >
                        Approve
                      </button>
                      <button 
                        className="button danger"
                        onClick={() => handleRejectProposal(proposal.eventProposalId)}
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      {activeTab === 'featured' && showFeaturedTab && (
        <div className="admin-tab-content">
          <FeaturedEventsManager />
        </div>
      )}
    </div>
  );
}