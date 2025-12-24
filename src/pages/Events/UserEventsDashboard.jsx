import React, { useState, useEffect } from 'react';
import { apiFetch } from '../../Services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';

export default function UserEventsDashboard() {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    console.log('UserEventsDashboard - user:', user);
    console.log('UserEventsDashboard - token:', token);
    
    if (user && user.id) {
      fetchUserEvents();
    }
  }, [user, token]);

  const fetchUserEvents = async () => {
    try {
      setLoading(true);
      console.log('Fetching events for user ID:', user.id);
      console.log('User role:', user.role);
      
      // Use user.id (lowercase) instead of user.Id (uppercase) and ensure it exists
      if (!user || !user.id) {
        throw new Error('User not authenticated');
      }
      
      let eventsData;
      
      // Fetch events based on user role
      if (user.role === 'Admin') {
        // For admins, show events they created
        eventsData = await apiFetch(`/api/Event/admin/${user.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else if (user.role === 'Student') {
        // For students, show events created from their approved proposals
        eventsData = await apiFetch(`/api/Event/student/${user.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        throw new Error('Unsupported user role');
      }
      
      console.log('Received events data:', eventsData);
      setEvents(Array.isArray(eventsData) ? eventsData : []);
    } catch (err) {
      console.error('Error fetching user events:', err);
      setError(err.message || 'Failed to load your events');
    } finally {
      setLoading(false);
    }
  };

  const handleViewEvent = (eventId) => {
    navigate(`/events/${eventId}`);
  };

  const handleManageApplications = (eventId) => {
    navigate(`/events/${eventId}/applications`);
  };

  if (error) return <div className="error">{error}</div>;
  if (!user) return <div>Please log in to view your events.</div>;
  if (!user.id) return <div>Loading user information...</div>;

  return (
    <div className="user-events-dashboard">
      <h2>My Events Dashboard</h2>
      <p>Manage events you've created and their applications.</p>
      
      {loading ? (
        <div className="loading">Loading your events...</div>
      ) : events.length === 0 ? (
        <div className="no-events">
          <p>You haven't created any events yet.</p>
          <button 
            className="button primary" 
            onClick={() => navigate('/admin')}
          >
            Create Your First Event
          </button>
        </div>
      ) : (
        <div className="events-grid">
          {events.map(event => (
            <div key={event.eventId} className="event-card">
              <h3 className="text-truncate">{event.title}</h3>
              <p className="event-description text-truncate-multiline-2">{event.description}</p>
              <div className="event-details">
                <p><strong>Date:</strong> {new Date(event.startDate).toLocaleDateString()}</p>
                <p><strong>Time:</strong> {event.startTime} - {event.endTime}</p>
                {event.latitude && event.longitude && (
                  <div className="event-location">
                    <p className="text-truncate"><strong>Location:</strong> {event.address || `Lat: ${event.latitude.toFixed(6)}, Lng: ${event.longitude.toFixed(6)}`}</p>
                    <img 
                      src={`https://static-maps.yandex.ru/1.x/?ll=${event.longitude},${event.latitude}&z=15&l=map&size=200,150&pt=${event.longitude},${event.latitude},pm2gnl&apikey=5f79b8fc-598a-465f-af65-5c61b31fb855`}
                      alt={`Location of ${event.title}`}
                      className="event-map-thumbnail"
                      onError={(e) => {
                        e.target.style.display = 'none';
                      }}
                    />
                  </div>
                )}
              </div>
              <div className="event-features">
                {event.enableQrCheckIn && <span className="feature-tag">QR Check-in</span>}
                {event.enableVolunteering && <span className="feature-tag">Volunteering</span>}
                {event.enableAttendeeRequests && <span className="feature-tag">Attendee Requests</span>}
                {event.enableCoinReward && <span className="feature-tag">Coin Reward: {event.coinRewardAmount}</span>}
              </div>
              <div className="event-actions">
                <button 
                  className="button secondary"
                  onClick={() => handleViewEvent(event.eventId)}
                >
                  View Event
                </button>
                <button 
                  className="button primary"
                  onClick={() => handleManageApplications(event.eventId)}
                >
                  Manage Applications
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}