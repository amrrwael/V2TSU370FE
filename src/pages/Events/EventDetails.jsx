import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiFetch } from '../../Services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { MarkdownRenderer } from '../../components/common/MarkdownEditor.jsx';

export default function EventDetails() {
  const { eventId } = useParams();
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mapLoaded, setMapLoaded] = useState(false);
  const [volunteerSurvey, setVolunteerSurvey] = useState(null);
  const [attendeeSurvey, setAttendeeSurvey] = useState(null);
  const [showVolunteerModal, setShowVolunteerModal] = useState(false);
  const [showAttendeeModal, setShowAttendeeModal] = useState(false);
  const [volunteerAnswers, setVolunteerAnswers] = useState({});
  const [attendeeAnswers, setAttendeeAnswers] = useState({});
  const [volunteerLoading, setVolunteerLoading] = useState(false);
  const [attendeeLoading, setAttendeeLoading] = useState(false);
  const [volunteerSuccess, setVolunteerSuccess] = useState(false);
  const [attendeeSuccess, setAttendeeSuccess] = useState(false);
  const [userVolunteerApplication, setUserVolunteerApplication] = useState(null);
  const [userAttendeeApplication, setUserAttendeeApplication] = useState(null);
  const [refreshApplications, setRefreshApplications] = useState(0);
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);

  // Add these SVG icons at the top of your EventDetails.jsx file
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
    Tag: () => (
      <svg className="meta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path>
        <line x1="7" y1="7" x2="7.01" y2="7"></line>
      </svg>
    ),
    QR: () => (
      <svg className="feature-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
        <rect x="7" y="7" width="3" height="3"></rect>
        <rect x="14" y="7" width="3" height="3"></rect>
        <rect x="7" y="14" width="3" height="3"></rect>
        <rect x="14" y="14" width="3" height="3"></rect>
      </svg>
    ),
    Volunteer: () => (
      <svg className="feature-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
        <circle cx="9" cy="7" r="4"></circle>
        <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
        <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
      </svg>
    ),
    Hand: () => (
      <svg className="feature-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2"></path>
        <path d="M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2"></path>
        <path d="M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8"></path>
        <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"></path>
      </svg>
    ),
    Coins: () => (
      <svg className="feature-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="9"></circle>
        <path d="M9 9h.01"></path>
        <path d="M15 9h.01"></path>
        <path d="M9 15h6"></path>
        <path d="M12 12h.01"></path>
      </svg>
    ),
    ArrowLeft: () => (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M19 12H5M12 19l-7-7 7-7" />
      </svg>
    ),
    Phone: () => (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect>
        <line x1="12" y1="18" x2="12.01" y2="18"></line>
      </svg>
    )
  };

  useEffect(() => {
    const fetchEvent = async () => {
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

    fetchEvent();
  }, [eventId, token]);

  // Check if user has already applied as volunteer or attendee
  useEffect(() => {
    const checkUserApplications = async () => {
      if (!event || !user) return;

      try {
        // Check volunteer applications
        const applications = await apiFetch(`/api/Application/user/${eventId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        const volunteerApp = applications.find(app => app.applicationType === 0); // 0 = Volunteer
        const attendeeApp = applications.find(app => app.applicationType === 1); // 1 = Attendee
        
        setUserVolunteerApplication(volunteerApp);
        setUserAttendeeApplication(attendeeApp);
      } catch (err) {
        console.error('Failed to check user applications:', err);
      }
    };

    checkUserApplications();
  }, [event, user, token, eventId, refreshApplications]);

  // Load Yandex Maps API
  useEffect(() => {
    if (!event || !event.latitude || !event.longitude) return;

    const loadYandexMap = () => {
      if (window.ymaps) {
        initializeMap();
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://api-maps.yandex.ru/2.1/?apikey=5f79b8fc-598a-465f-af65-5c61b31fb855&lang=en_US';
      script.onload = initializeMap;
      document.head.appendChild(script);
    };

    const initializeMap = () => {
      window.ymaps.ready(() => {
        if (!mapContainerRef.current) return;
        
        // Create map centered on event location
        const map = new window.ymaps.Map(mapContainerRef.current, {
          center: [event.latitude, event.longitude],
          zoom: 15,
          controls: ['zoomControl', 'geolocationControl']
        });

        // Add marker at event location
        const placemark = new window.ymaps.Placemark(
          [event.latitude, event.longitude],
          {
            balloonContent: `<strong>${event.title}</strong><br>${event.address || 'Event Location'}`
          },
          {
            preset: 'islands#blueDotIcon'
          }
        );

        map.geoObjects.add(placemark);
        mapInstanceRef.current = map;
        setMapLoaded(true);
      });
    };

    loadYandexMap();

    // Cleanup function
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.destroy();
      }
    };
  }, [event]);

  // Fetch surveys when event is loaded
  useEffect(() => {
    const fetchSurveys = async () => {
      if (event) {
        try {
          // Fetch volunteer survey questions
          const volunteerQuestions = await apiFetch(`/api/Volunteer/survey-questions/${event.eventId}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          
          // Fetch attendee survey questions
          const attendeeQuestions = await apiFetch(`/api/Attendee/survey-questions/${event.eventId}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          
          // Create volunteer survey object with questions
          const volunteerSurvey = volunteerQuestions && volunteerQuestions.length > 0 ? {
            surveyType: 0, // Volunteer
            questions: volunteerQuestions
          } : null;
          
          // Create attendee survey object with questions
          const attendeeSurvey = attendeeQuestions && attendeeQuestions.length > 0 ? {
            surveyType: 1, // Attendee
            questions: attendeeQuestions
          } : null;
          
          setVolunteerSurvey(volunteerSurvey);
          setAttendeeSurvey(attendeeSurvey);
        } catch (err) {
          console.error('Failed to fetch survey questions:', err);
        }
      }
    };

    fetchSurveys();
  }, [event, token]);

  const handleVolunteerSubmit = async (e) => {
    e.preventDefault();
    setVolunteerLoading(true);
    setError(''); // Clear any previous errors
    
    try {
      // If there's a volunteer survey, use the survey endpoint
      // Otherwise, use the simple request endpoint
      if (volunteerSurvey && volunteerSurvey.questions && volunteerSurvey.questions.length > 0) {
        // Validate that all questions have answers
        const unansweredQuestions = volunteerSurvey.questions.filter(q => 
          !volunteerAnswers[q.questionId] || volunteerAnswers[q.questionId].trim() === ''
        );
        
        if (unansweredQuestions.length > 0) {
          throw new Error('Please answer all survey questions');
        }
        
        const answers = Object.entries(volunteerAnswers).map(([questionId, content]) => ({
          QuestionId: questionId,
          Content: content
        }));
        
        try {
          const response = await apiFetch('/api/Volunteer/apply', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
              EventId: event.eventId,
              Answers: answers
            })
          });
          
          // If we get here, the request was successful
          // response is already the parsed data, not the Response object
        } catch (apiError) {
          // Handle API errors
          throw new Error(apiError.message || 'Failed to submit volunteer application');
        }
      } else {
        // No survey questions, use simple request
        try {
          const response = await apiFetch('/api/Volunteer/request', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
              EventId: event.eventId
            })
          });
          
          // If we get here, the request was successful
          // response is already the parsed data, not the Response object
        } catch (apiError) {
          // Handle API errors
          throw new Error(apiError.message || 'Failed to submit volunteer request');
        }
      }
      
      setVolunteerSuccess(true);
      // Refresh user applications
      setTimeout(() => {
        setRefreshApplications(prev => prev + 1);
        setShowVolunteerModal(false);
        setVolunteerSuccess(false);
        setVolunteerAnswers({});
      }, 2000);
    } catch (err) {
      console.error('Volunteer submission error:', err);
      setError(err.message || 'Failed to submit volunteer application. Please try again.');
    } finally {
      setVolunteerLoading(false);
    }
  };

  const handleAttendeeSubmit = async (e) => {
    e.preventDefault();
    setAttendeeLoading(true);
    setError(''); // Clear any previous errors
    
    try {
      // If there's an attendee survey, use the survey endpoint
      // Otherwise, use the simple request endpoint
      if (attendeeSurvey && attendeeSurvey.questions && attendeeSurvey.questions.length > 0) {
        // Validate that all questions have answers
        const unansweredQuestions = attendeeSurvey.questions.filter(q => 
          !attendeeAnswers[q.questionId] || attendeeAnswers[q.questionId].trim() === ''
        );
        
        if (unansweredQuestions.length > 0) {
          throw new Error('Please answer all survey questions');
        }
        
        const answers = Object.entries(attendeeAnswers).map(([questionId, content]) => ({
          QuestionId: questionId,
          Content: content
        }));
        
        try {
          const response = await apiFetch('/api/Attendee/request-with-survey', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
              EventId: event.eventId,
              Answers: answers
            })
          });
          
          // If we get here, the request was successful
          // response is already the parsed data, not the Response object
        } catch (apiError) {
          // Handle API errors
          throw new Error(apiError.message || 'Failed to submit attendee request');
        }
      } else {
        // No survey questions, use simple request
        try {
          const response = await apiFetch('/api/Attendee/request', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
              EventId: event.eventId
            })
          });
          
          // If we get here, the request was successful
          // response is already the parsed data, not the Response object
        } catch (apiError) {
          // Handle API errors
          throw new Error(apiError.message || 'Failed to submit attendee request');
        }
      }
      
      setAttendeeSuccess(true);
      // Refresh user applications
      setTimeout(() => {
        setRefreshApplications(prev => prev + 1);
        setShowAttendeeModal(false);
        setAttendeeSuccess(false);
        setAttendeeAnswers({});
      }, 2000);
    } catch (err) {
      console.error('Attendee submission error:', err);
      setError(err.message || 'Failed to submit attendee request. Please try again.');
    } finally {
      setAttendeeLoading(false);
    }
  };

  const handleVolunteerAnswerChange = (questionId, value) => {
    setVolunteerAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const handleAttendeeAnswerChange = (questionId, value) => {
    setAttendeeAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  if (loading) return <div className="loading">Loading event details...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!event) return <div className="error">Event not found</div>;

  const formatDate = (date) => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(date).toLocaleDateString('en-US', options);
  };

  // Helper function to format event type
  const formatEventType = (type) => {
  if (!type) return 'Event';

  // Ensure type is a string
  const typeStr = typeof type === 'string' ? type : type.name || type.displayName || 'Event';

  return typeStr
    .replace(/([A-Z])/g, ' $1')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .trim()
    .replace(/^./, str => str.toUpperCase());
};


  // Get tags - handle both string array and object array
  const tags = Array.isArray(event.tags) 
    ? event.tags.map(tag => typeof tag === 'string' ? tag : tag.name || tag.displayName || '')
    : [];

  // Default placeholder image
  const defaultImage = "https://images.unsplash.com/photo-1501281664445-0-1b5e8fba119?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80";
  const formattedType = formatEventType(event.type);
  return (
    <div className="page-container">
      {loading && (
        <div className="loading-overlay">
          <div className="spinner"></div>
          <p>Loading event details...</p>
        </div>
      )}

      <div className="event-details-container">
        {/* Event Header */}
        <div className="event-header">
          {/* Add cover image here */}
          {event.coverImageUrl && (
            <div className="event-cover-image">
              <img
                src={`${import.meta.env.VITE_API_BASE_URL}${event.coverImageUrl}`}
                alt={event.title}
                onError={(e) => (e.target.src = defaultImage)}
                className="object-cover w-full h-full"
              />
              <div className="event-cover-overlay"></div>
            </div>
          )}
          
          <div className="event-header-content">
            <div className="event-title-section">
              <h1 className="event-title">{event.title}</h1>
              <span className={`event-status ${event.status.toLowerCase()}`}>
                {event.status}
              </span>
            </div>
            
            <div className="event-actions">
              {/* Show QR Code button only if user is event creator/admin and QR check-in is enabled */}
              
              
              <button 
                className="button secondary"
                onClick={() => navigate('/events')}
              >
                <Icons.ArrowLeft /> Back to Events
              </button>
            </div>
          </div>
          
          {/* Event Type Display */}
          {formattedType !== "Regular Event" && (
  <div className="event-type-display">
    <span className="event-type-badge-large">
      {formattedType}
    </span>
  </div>
)}

          
          <div className="event-meta">
            <div className="meta-item">
              <Icons.Calendar />
              <span>{formatDate(event.startDate)}</span>
            </div>
            <div className="meta-item">
              <Icons.Clock />
              <span>{event.startTime} - {event.endTime}</span>
            </div>
            <div className="meta-item">
              <Icons.Location />
              <span>{event.address || `${event.latitude?.toFixed(6)}, ${event.longitude?.toFixed(6)}`}</span>
            </div>
            <div className="meta-item">
              <Icons.User />
              <span>Created by {event.adminName || 'Unknown'}</span>
            </div>
          </div>
        </div>

        {/* Event Content */}
        <div className="event-content">
          {/* Description */}
          <div className="event-description-section">
            <h3>Description</h3>
            <MarkdownRenderer text={event.description} />
          </div>

          {/* Event Tags Section */}
          {tags.length > 0 && (
            <div className="event-tags-section">
              <h3>
                <Icons.Tag />
                Event Tags
              </h3>
              <div className="event-tags-container">
                {tags.map((tag, index) => (
                  <span key={index} className="event-tag-large">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Speaker Information */}
          {(event.speakerName || event.speakerDescription) && (
            <div className="event-speaker-section">
              <h3>Speaker Information</h3>
              <div className="speaker-info">
                {event.speakerName && (
                  <div className="speaker-name">
                    <Icons.User /> {event.speakerName}
                  </div>
                )}
                {event.speakerDescription && (
                  <div className="speaker-description">
                    {event.speakerDescription}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Location */}
          {event.latitude && event.longitude && (
            <div className="event-location-section">
              <h3>Location</h3>
              {event.address && (
                <p className="location-address">
                  <Icons.Location /> {event.address}
                </p>
              )}
              
              {/* Interactive Map */}
              <div className="location-map">
                <div 
                  ref={mapContainerRef} 
                  className="interactive-event-map"
                  style={{ width: '100%', height: '400px' }}
                />
                {!mapLoaded && (
                  <div className="map-loading-placeholder">
                    <p>Loading map...</p>
                    {/* Fallback to static map while loading */}
                    <img 
                      src={`https://static-maps.yandex.ru/1.x/?ll=${event.longitude},${event.latitude}&z=15&l=map&size=600,400&pt=${event.longitude},${event.latitude},pm2gnl&apikey=5f79b8fc-598a-465f-af65-5c61b31fb855`}
                      alt={`Location of ${event.title}`}
                      className="event-details-map"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        // Hide the loading placeholder if both maps fail to load
                        e.target.parentElement.style.display = 'none';
                      }}
                      onLoad={(e) => {
                        // Ensure the static map is only shown if the interactive map hasn't loaded yet
                        if (!mapLoaded) {
                          e.target.style.display = 'block';
                        }
                      }}
                    />
                  </div>
                )}
              </div>
              
              <p className="location-coordinates">
                Coordinates: {event.latitude.toFixed(6)}, {event.longitude.toFixed(6)}
              </p>
              
              {/* Directions Button */}
              <div className="map-actions">
                <a 
                  href={`https://yandex.com/maps/?pt=${event.longitude},${event.latitude}&z=15&l=map`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="button map-directions-button"
                >
                  Get Directions
                </a>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="event-actions-section">
            <div className="action-buttons">
              {event.enableVolunteering && (
                userVolunteerApplication ? (
                  userVolunteerApplication.status === 'Accepted' ? (
                    <>
                      <div className="application-status accepted">
                        <span className="status-text">Accepted as Volunteer</span>
                      </div>
                      <button 
                        className="button action-button checkin-button"
                        // onClick={() => {}} // Functionality to be added later
                      >
                        Check-in
                      </button>
                    </>
                  ) : userVolunteerApplication.status === 'Rejected' ? (
                    <div className="application-status rejected">
                      <span className="status-text">Application Rejected</span>
                    </div>
                  ) : (
                    <button 
                      className="button action-button volunteer-button"
                      disabled
                    >
                      Application Pending
                    </button>
                  )
                ) : (
                  <button 
                    className="button action-button volunteer-button"
                    onClick={() => setShowVolunteerModal(true)}
                  >
                    Volunteer for Event
                  </button>
                )
              )}
              
              {event.enableAttendeeRequests && (
                userAttendeeApplication ? (
                  userAttendeeApplication.status === 'Accepted' ? (
                    <>
                      <div className="application-status accepted">
                        <span className="status-text">Accepted to Attend</span>
                      </div>
                    </>
                  ) : userAttendeeApplication.status === 'Rejected' ? (
                    <div className="application-status rejected">
                      <span className="status-text">Registration Rejected</span>
                    </div>
                  ) : (
                    <button 
                      className="button action-button register-button"
                      disabled
                    >
                      Registration Pending
                    </button>
                  )
                ) : (
                  <button 
                    className="button action-button register-button"
                    onClick={() => setShowAttendeeModal(true)}
                  >
                    Register to Attend
                  </button>
                )
              )}
            </div>
          </div>

          {/* Event Features */}
          <div className="event-features-section">
            <h3>Event Features</h3>
            <div className="features-grid">
              {event.enableQrCheckIn && (
                <div className="feature-item">
                  <Icons.QR />
                  <div>
                    <h4>QR Code Check-In</h4>
                    <p>This event supports QR code check-in</p>
                  </div>
                </div>
              )}

              {event.enableVolunteering && (
                <div className="feature-item">
                  <Icons.Volunteer />
                  <div>
                    <h4>Volunteering Available</h4>
                    <p>You can volunteer for this event</p>
                  </div>
                </div>
              )}

              {event.enableAttendeeRequests && (
                <div className="feature-item">
                  <Icons.Hand />
                  <div>
                    <h4>Attendee Requests</h4>
                    <p>Registration required to attend</p>
                  </div>
                </div>
              )}

              {event.enableCoinReward && (
                <div className="feature-item">
                  <Icons.Coins />
                  <div>
                    <h4>Coin Reward</h4>
                    <p>Earn {event.coinRewardAmount} coins by attending this event</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Volunteer Modal */}
      {showVolunteerModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Volunteer for {event.title}</h2>
              <button 
                className="modal-close" 
                onClick={() => setShowVolunteerModal(false)}
                disabled={volunteerLoading}
              >
                ×
              </button>
            </div>
            
            {volunteerSuccess ? (
              <div className="success-message">
                <p>✅ Volunteer application submitted successfully!</p>
              </div>
            ) : (
              <form onSubmit={handleVolunteerSubmit}>
                <div className="modal-body">
                  <p>Please fill out the volunteer application form:</p>
                  
                  {volunteerSurvey && volunteerSurvey.questions && volunteerSurvey.questions.length > 0 ? (
                    <div className="survey-questions">
                      {volunteerSurvey.questions.map((question) => (
                        <div key={question.questionId} className="form-group">
                          <label htmlFor={`volunteer-${question.questionId}`}>
                            {question.content}
                          </label>
                          <textarea
                            id={`volunteer-${question.questionId}`}
                            value={volunteerAnswers[question.questionId] || ''}
                            onChange={(e) => handleVolunteerAnswerChange(question.questionId, e.target.value)}
                            required
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="survey-placeholder">
                      <p>No volunteer survey questions available for this event.</p>
                      <p className="help-text">Click submit to volunteer for this event.</p>
                    </div>
                  )}
                </div>
                
                <div className="modal-footer">
                  <button 
                    type="button" 
                    className="button secondary"
                    onClick={() => setShowVolunteerModal(false)}
                    disabled={volunteerLoading}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="button primary"
                    disabled={volunteerLoading}
                  >
                    {volunteerLoading ? 'Submitting...' : 'Submit Application'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Attendee Registration Modal */}
      {showAttendeeModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Register to Attend {event.title}</h2>
              <button 
                className="modal-close" 
                onClick={() => setShowAttendeeModal(false)}
                disabled={attendeeLoading}
              >
                ×
              </button>
            </div>
            
            {attendeeSuccess ? (
              <div className="success-message">
                <p>✅ Registration submitted successfully!</p>
              </div>
            ) : (
              <form onSubmit={handleAttendeeSubmit}>
                <div className="modal-body">
                  <p>Please fill out the registration form:</p>
                  
                  {attendeeSurvey && attendeeSurvey.questions && attendeeSurvey.questions.length > 0 ? (
                    <div className="survey-questions">
                      {attendeeSurvey.questions.map((question) => (
                        <div key={question.questionId} className="form-group">
                          <label htmlFor={`attendee-${question.questionId}`}>
                            {question.content}
                          </label>
                          <textarea
                            id={`attendee-${question.questionId}`}
                            value={attendeeAnswers[question.questionId] || ''}
                            onChange={(e) => handleAttendeeAnswerChange(question.questionId, e.target.value)}
                            required
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="survey-placeholder">
                      <p>No registration survey questions available for this event.</p>
                      <p className="help-text">Click register to request attendance for this event.</p>
                    </div>
                  )}
                </div>
                
                <div className="modal-footer">
                  <button 
                    type="button" 
                    className="button secondary"
                    onClick={() => setShowAttendeeModal(false)}
                    disabled={attendeeLoading}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="button primary"
                    disabled={attendeeLoading}
                  >
                    {attendeeLoading ? 'Submitting...' : 'Register'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}