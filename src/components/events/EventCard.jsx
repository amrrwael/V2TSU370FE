// src/components/events/EventCard.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { trackingService } from '../../Services/tracking';
import { useAuth } from '../../context/AuthContext';
import { formatDate, truncateText, formatEventType } from '../../utils/formatters';
import { MarkdownRenderer } from '../common/MarkdownEditor';

// Modern outline icons (using SVG)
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
  Tag: () => (
    <svg className="meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path>
      <line x1="7" y1="7" x2="7.01" y2="7"></line>
    </svg>
  ),
  Volunteer: () => (
    <svg className="feature-tag-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
      <circle cx="9" cy="7" r="4"></circle>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
      <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
    </svg>
  ),
  QR: () => (
    <svg className="feature-tag-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
      <rect x="7" y="7" width="3" height="3"></rect>
      <rect x="14" y="7" width="3" height="3"></rect>
      <rect x="7" y="14" width="3" height="3"></rect>
      <rect x="14" y="14" width="3" height="3"></rect>
    </svg>
  ),
  Coins: () => (
    <svg className="feature-tag-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9"></circle>
      <path d="M9 9h.01"></path>
      <path d="M15 9h.01"></path>
      <path d="M9 15h6"></path>
      <path d="M12 12h.01"></path>
    </svg>
  )
};



export const EventCard = ({ event }) => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleClick = () => {
    // Track the event click before navigation
    if (user) {
      trackingService.trackEventClick(event, user.id, {
        source: 'event_card',
        page_location: window.location.pathname,
      });
    }
    
    // Navigate to event details
    navigate(`/events/${event.eventId || event.id}`);
  };

  const getStatusBadgeClass = (status) => {
    const statusLower = status?.toLowerCase();
    if (statusLower === 'active' || statusLower === 'approved') return 'event-status-badge active';
    if (statusLower === 'pending') return 'event-status-badge pending';
    if (statusLower === 'cancelled' || statusLower === 'rejected') return 'event-status-badge cancelled';
    return 'event-status-badge';
  };

  // Default placeholder image
  const defaultImage = "https://images.unsplash.com/photo-1501281664445-0-1b5e8fba119?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80";

  // Get tags - handle both string array and object array
  const tags = Array.isArray(event.tags) 
    ? event.tags.map(tag => typeof tag === 'string' ? tag : tag.name || tag.displayName || '')
    : [];
  
  // Show only first 3 tags in card with truncation
  const displayTags = tags.slice(0, 3);
  const formattedType = formatEventType(event.type);
  return (
    <div className="event-card" onClick={handleClick}>
      {/* Cover Image */}
      <div className="event-card-image-container">
        {event.coverImageUrl ? (
          <img
            src={`${import.meta.env.VITE_API_BASE_URL || ''}${event.coverImageUrl}`}
            alt={event.title}
            className="event-card-image"
            onError={(e) => {
              e.target.src = defaultImage;
            }}
          />
        ) : (
          <div className="event-card-image-fallback">
            <Icons.Calendar />
          </div>
        )}
      </div>

      <div className="event-card-content">
        {/* Event Type Badge */}
        {formattedType !== "Regular Event" && (
  <div className="event-type-display">
    <span className="event-type-badge-large">
      {formattedType}
    </span>
  </div>
)}



        <div className="event-card-header">
          <h3 className="event-card-title">{event.title}</h3>
          {event.status && (
            <span className={getStatusBadgeClass(event.status)}>
              {event.status}
            </span>
          )}
        </div>

        <div className="event-card-description">
          {event.description ? (
            <MarkdownRenderer text={truncateText(event.description, 100)} />
          ) : (
            "No description provided"
          )}
        </div>

        <div className="event-card-meta">
          <div className="meta-item">
            <Icons.Calendar />
            <span>{formatDate(event.startDate)}</span>
          </div>
          <div className="meta-item">
            <Icons.Clock />
            <span>{event.startTime} - {event.endTime}</span>
          </div>
        </div>

        {/* Event Tags */}
        {displayTags.length > 0 && (
          <div className="event-card-tags">
            <div className="meta-item">
              <Icons.Tag />
              <span>Tags:</span>
            </div>
            <div className="event-card-tags-truncated">
              {displayTags.map((tag, index) => (
                <span key={index} className="event-tag" title={tag}>
                  {tag}
                </span>
              ))}
              {tags.length > 3 && (
                <span className="event-tag">+{tags.length - 3} more</span>
              )}
            </div>
          </div>
        )}

        <div className="event-card-features">
          {event.enableVolunteering && (
            <span className="feature-tag">
              <Icons.Volunteer />
              Volunteer
            </span>
          )}
          {event.enableQrCheckIn && (
            <span className="feature-tag">
              <Icons.QR />
              QR Check-in
            </span>
          )}
          {event.enableCoinReward && (
            <span className="feature-tag">
              <Icons.Coins />
              {event.coinRewardAmount || 0} coins
            </span>
          )}
        </div>
      </div>
    </div>
  );
};