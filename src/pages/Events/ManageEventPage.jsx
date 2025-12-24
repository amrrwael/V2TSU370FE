import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiFetch } from '../../Services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import '../../styles/ManageEventPage.css';
import { getEventTypeString } from '../../utils/eventTypeUtils';
import EndEventWithSurvey from './EndEventWithSurvey.jsx';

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
  Settings: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="3"></circle>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
    </svg>
  ),
  QrCode: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
      <path d="M7 7h.01M7 11h.01M7 15h.01"></path>
      <path d="M11 7h.01"></path>
      <path d="M11 11h3"></path>
      <path d="M11 15h.01"></path>
      <path d="M15 7h.01"></path>
      <path d="M15 11h.01"></path>
      <path d="M15 15h.01"></path>
    </svg>
  ),
  Applications: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
      <polyline points="14 2 14 8 20 8"></polyline>
      <line x1="16" y1="13" x2="8" y2="13"></line>
      <line x1="16" y1="17" x2="8" y2="17"></line>
      <polyline points="10 9 9 9 8 9"></polyline>
    </svg>
  ),
  Eye: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
      <circle cx="12" cy="12" r="3"></circle>
    </svg>
  ),
  End: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10"></circle>
      <line x1="9" y1="9" x2="15" y2="15"></line>
      <line x1="15" y1="9" x2="9" y2="15"></line>
    </svg>
  ),
  ArrowLeft: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="19" y1="12" x2="5" y2="12"></line>
      <polyline points="12 19 5 12 12 5"></polyline>
    </svg>
  ),
  Tag: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path>
      <line x1="7" y1="7" x2="7.01" y2="7"></line>
    </svg>
  ),
  Speaker: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"></path>
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path>
      <circle cx="12" cy="7" r="4"></circle>
    </svg>
  ),
  MapPin: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
      <circle cx="12" cy="10" r="3"></circle>
    </svg>
  ),
  Feature: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
    </svg>
  )
};

export default function ManageEventPage() {
  const { eventId } = useParams();
  const { token, user } = useAuth();
  const navigate = useNavigate();
  
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [endingEvent, setEndingEvent] = useState(false);
  const [showEndEventModal, setShowEndEventModal] = useState(false);

  useEffect(() => {
    fetchEventDetails();
  }, [eventId, token]);

  const fetchEventDetails = async () => {
    try {
      setLoading(true);
      const data = await apiFetch(`/api/Event/${eventId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEvent(data);
    } catch (err) {
      setError(err.message || 'Failed to load event details');
    } finally {
      setLoading(false);
    }
  };

  const isAuthorized = () => {
    if (!user || !event) return false;
    return event.adminId === user.userId || 
           user.role === 'Admin' || 
           event.createdById === user.userId;
  };

  const handleViewQRCode = () => {
    navigate(`/events/${eventId}/qr-code`);
  };

  const handleManageApplications = () => {
    navigate(`/events/${eventId}/applications`);
  };

  const handleViewEvent = () => {
    navigate(`/events/${eventId}`);
  };

  const handleEventEnded = (result) => {
    // Refresh event data
    fetchEventDetails();
    // Close the modal
    setShowEndEventModal(false);
    
    // Show success message
    if (result.surveyCreated) {
      alert('Event ended successfully! Post-event survey has been created.');
    } else {
      alert('Event ended successfully!');
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading event details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="error-container">
          <h2>Error</h2>
          <p>{error}</p>
          <button className="button primary" onClick={() => navigate(-1)}>
            <Icons.ArrowLeft /> Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="page-container">
        <div className="error-container">
          <h2>Event Not Found</h2>
          <p>The requested event could not be found.</p>
          <button className="button primary" onClick={() => navigate(-1)}>
            <Icons.ArrowLeft /> Go Back
          </button>
        </div>
      </div>
    );
  }

  if (!isAuthorized()) {
    return (
      <div className="page-container">
        <div className="error-container">
          <h2>Access Denied</h2>
          <p>You are not authorized to manage this event.</p>
          <p>Only the event creator or administrators can access this page.</p>
          <button className="button primary" onClick={() => navigate(-1)}>
            <Icons.ArrowLeft /> Go Back
          </button>
        </div>
      </div>
    );
  }

  const isEventEnded = event.status === 'Ended' || event.status === 'Completed';
  const isEventActive = event.status === 'Active' || event.status === 'Ongoing';

  return (
    <div className="page-container">
      <div className="manage-event-page">
        <div className="page-header">
          <h1>Manage Event: {event.title}</h1>
          <button className="button secondary" onClick={() => navigate(-1)}>
            <Icons.ArrowLeft /> Back to My Events
          </button>
        </div>

        <div className="event-info-container">
          <div className="event-basic-info">
            <h2>{event.title}</h2>
            <div className="event-meta">
              {event.type && (
                <span className="event-type-badge">
                  {getEventTypeString(event.type)}
                </span>
              )}
              <span className={`event-status-badge ${event.status?.toLowerCase()}`}>
                {event.status || 'Active'}
              </span>
            </div>
            <p className="event-description">{event.description}</p>
          </div>

          <div className="event-details-grid">
            <div className="detail-card">
              <h3><Icons.Calendar /> Date & Time</h3>
              <p><strong>Date:</strong> {new Date(event.startDate).toLocaleDateString()}</p>
              <p><strong>Time:</strong> {event.startTime} - {event.endTime}</p>
            </div>

            <div className="detail-card">
              <h3><Icons.MapPin /> Location</h3>
              <p>{event.address || 'No location specified'}</p>
              {event.latitude && event.longitude && (
                <p className="coordinates">
                  Coordinates: {event.latitude.toFixed(6)}, {event.longitude.toFixed(6)}
                </p>
              )}
            </div>

            <div className="detail-card">
              <h3><Icons.Feature /> Features</h3>
              <div className="feature-list">
                {event.enableQrCheckIn && <span className="feature-badge">QR Check-In</span>}
                {event.enableVolunteering && <span className="feature-badge">Volunteering</span>}
                {event.enableAttendeeRequests && <span className="feature-badge">Attendee Requests</span>}
              </div>
            </div>

            {event.speakerName && (
              <div className="detail-card">
                <h3><Icons.Speaker /> Speaker</h3>
                <p><strong>Name:</strong> {event.speakerName}</p>
                {event.speakerDescription && (
                  <p><strong>Description:</strong> {event.speakerDescription}</p>
                )}
              </div>
            )}

            {event.tags && event.tags.length > 0 && (
              <div className="detail-card">
                <h3><Icons.Tag /> Tags</h3>
                <div className="tags-list">
                  {event.tags.map((tag, index) => (
                    <span key={index} className="tag-chip">{tag}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="management-actions">
          <h2>Event Management</h2>
          
          <div className="action-buttons-grid">
            <button 
              className="action-button primary"
              onClick={handleViewEvent}
            >
              <Icons.Eye /> View Event Page
            </button>

            {event.enableQrCheckIn && (
              <button 
                className="action-button primary"
                onClick={handleViewQRCode}
                disabled={isEventEnded}
              >
                <Icons.QrCode /> View QR Code
              </button>
            )}

            {(event.enableVolunteering || event.enableAttendeeRequests) ? (
              <button 
                className="action-button primary"
                onClick={handleManageApplications}
              >
                <Icons.Applications /> Manage Applications
              </button>
            ) : (
              <button 
                className="action-button secondary"
                onClick={handleManageApplications}
                disabled={true}
                title="This event doesn't have applications enabled"
              >
                <Icons.Applications /> Manage Applications (Disabled)
              </button>
            )}

            <button 
              className={`action-button ${isEventEnded ? 'secondary' : 'warning'}`}
              onClick={() => setShowEndEventModal(true)}
              disabled={isEventEnded}
            >
              {isEventEnded ? (
                <>✅ Event Ended</>
              ) : (
                <><Icons.End /> End Event</>
              )}
            </button>
          </div>

          {isEventEnded && (
            <div className="warning-message">
              <p>⚠️ This event has already been ended and cannot be modified further.</p>
            </div>
          )}

          {!event.enableQrCheckIn && (
            <div className="info-message">
              <p>ℹ️ QR Code feature is not enabled for this event.</p>
            </div>
          )}
        </div>
      </div>

      {/* End Event Modal */}
      {showEndEventModal && (
        <div className="modal-overlay">
          <EndEventWithSurvey
            eventId={eventId}
            eventTitle={event?.title}
            onClose={() => setShowEndEventModal(false)}
            onEventEnded={handleEventEnded}
          />
        </div>
      )}
    </div>
  );
}