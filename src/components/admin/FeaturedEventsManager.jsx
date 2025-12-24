import React, { useState, useEffect } from 'react';
import { apiFetch } from '../../Services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import FeaturedEventsSlider from '../../pages/Events/FeaturedEventsSlider.jsx';
import { Star, X, Search, RefreshCw } from 'lucide-react';
import '../../styles/FeaturedEventsManager.css';

// SVG Icons matching your design
const Icons = {
  Calendar: () => (
    <svg className="meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
      <line x1="16" y1="2" x2="16" y2="6"></line>
      <line x1="8" y1="2" x2="8" y2="6"></line>
      <line x1="3" y1="10" x2="21" y2="10"></line>
    </svg>
  ),
  Star: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
    </svg>
  )
};

export default function FeaturedEventsManager() {
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [allEvents, setAllEvents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSliderEnabled, setIsSliderEnabled] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const defaultImage = "https://images.unsplash.com/photo-1501281664445-0-1b5e8fba119?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80";

  useEffect(() => {
    loadData();
  }, [token]);

  const loadData = async () => {
    if (!token) return;
    
    setLoading(true);
    setError('');
    
    try {
      // Load featured events
      const featuredResponse = await apiFetch('/api/Event/featured', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFeaturedEvents(Array.isArray(featuredResponse) ? featuredResponse : []);
      
      // Load all events (for search)
      const allResponse = await apiFetch('/api/Event', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAllEvents(Array.isArray(allResponse?.items) ? allResponse.items : allResponse || []);
    } catch (err) {
      console.error('Failed to load events:', err);
      setError('Failed to load events. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (query) => {
    if (!token) return;
    
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    
    try {
      const params = new URLSearchParams({
        search: query,
        pageNumber: '1',
        pageSize: '10'
      });
      
      const response = await apiFetch(`/api/Event?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const results = Array.isArray(response?.items) ? response.items : response || [];
      setSearchResults(results.filter(event => 
        !featuredEvents.some(featured => featured.eventId === event.eventId)
      ));
    } catch (err) {
      console.error('Search error:', err);
      setError('Search failed. Please try again.');
    }
  };

  const handleSetFeatured = async (eventId, isFeatured) => {
    if (!token) return;
    
    try {
      await apiFetch(`/api/Event/${eventId}/set-featured/${isFeatured}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setMessage(`Event ${isFeatured ? 'added to' : 'removed from'} featured successfully!`);
      setTimeout(() => setMessage(''), 3000);
      loadData(); // Refresh data
    } catch (err) {
      console.error('Failed to update featured status:', err);
      setError(err.message || 'Failed to update featured status');
      setTimeout(() => setError(''), 5000);
    }
  };

  const handleRemoveFeatured = async (eventId) => {
    if (window.confirm('Remove this event from featured?')) {
      await handleSetFeatured(eventId, false);
    }
  };

  const handleAddFeatured = async (eventId) => {
    await handleSetFeatured(eventId, true);
  };

  const handleRefresh = () => {
    loadData();
    setMessage('Data refreshed!');
    setTimeout(() => setMessage(''), 2000);
  };

  const filteredEvents = allEvents.filter(event => 
    !featuredEvents.some(featured => featured.eventId === event.eventId)
  );

  return (
    <div className="featured-events-manager">
      <div className="featured-header">
        <h3>Featured Events Management</h3>
        <button
          onClick={handleRefresh}
          className="refresh-button"
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>
      
      {message && <div className="success-message">{message}</div>}
      {error && <div className="error-message">{error}</div>}
      
      <div className="featured-controls">
        {/* Slider Preview Section */}
        <div className="control-section">
          <h4>
            <Icons.Star /> Slider Preview
          </h4>
          <div className="slider-preview-container">
            <div className="slider-toggle">
              <label>
                <input
                  type="checkbox"
                  checked={isSliderEnabled}
                  onChange={(e) => setIsSliderEnabled(e.target.checked)}
                />
                Enable Featured Events Slider on Homepage
              </label>
            </div>
            
            {isSliderEnabled && (
              <div className="slider-demo">
                <FeaturedEventsSlider />
              </div>
            )}
          </div>
        </div>
        
        {/* Featured Events List */}
        <div className="control-section">
          <h4>
            <Icons.Star /> Currently Featured Events ({featuredEvents.length})
          </h4>
          
          {loading ? (
            <div className="loading">Loading featured events...</div>
          ) : featuredEvents.length === 0 ? (
            <div className="no-featured">
              <p>No featured events yet.</p>
              <p className="hint">Events you feature will appear in the homepage slider.</p>
            </div>
          ) : (
            <div className="featured-events-grid">
              {featuredEvents.map(event => (
                <div key={event.eventId} className="featured-event-card">
                  <div className="featured-event-image">
                    {event.coverImageUrl ? (
                      <img
                        src={`${import.meta.env.VITE_API_BASE_URL || ''}${event.coverImageUrl}`}
                        alt={event.title}
                        onError={(e) => {
                          e.target.src = defaultImage;
                        }}
                      />
                    ) : (
                      <div className="image-fallback">
                        <Icons.Calendar />
                      </div>
                    )}
                    <div className="featured-badge">
                      <Icons.Star />
                    </div>
                  </div>
                  
                  <div className="featured-event-info">
                    <h4 className="event-title">{event.title}</h4>
                    <div className="featured-event-meta">
                      <span className="date">
                        {new Date(event.startDate).toLocaleDateString()}
                      </span>
                      <span className="time">{event.startTime}</span>
                    </div>
                    <div className="featured-event-actions">
                      <button
                        className="remove-button"
                        onClick={() => handleRemoveFeatured(event.eventId)}
                      >
                        <X size={16} />
                        Remove from Featured
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Add Events Section */}
        <div className="control-section">
          <h4>Add Events to Featured</h4>
          
          <div className="search-section">
            <div className="search-input-container">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search events to feature..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  handleSearch(e.target.value);
                }}
                className="search-input"
              />
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSearchResults([]);
                  }}
                  className="clear-search"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>
          
          <div className="available-events">
            <h5>Available Events</h5>
            {searchResults.length > 0 ? (
              <div className="search-results">
                {searchResults.slice(0, 5).map(event => (
                  <div key={event.eventId} className="available-event">
                    <span className="event-title">{event.title}</span>
                    <button
                      className="feature-button"
                      onClick={() => handleAddFeatured(event.eventId)}
                    >
                      <Star size={16} />
                      Feature
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="recent-events">
                <p>Recent Events:</p>
                {filteredEvents.slice(0, 5).map(event => (
                  <div key={event.eventId} className="available-event">
                    <span className="event-title">{event.title}</span>
                    <button
                      className="feature-button"
                      onClick={() => handleAddFeatured(event.eventId)}
                    >
                      <Star size={16} />
                      Feature
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}