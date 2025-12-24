import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { apiFetch } from '../../Services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

export default function ManageApplications() {
  const { eventId } = useParams();
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [volunteerApplications, setVolunteerApplications] = useState([]);
  const [attendeeRequests, setAttendeeRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedApplication, setSelectedApplication] = useState(null);

  const fetchEventData = async () => {
    try {
      const eventData = await apiFetch(`/api/Event/${eventId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEvent(eventData);
    } catch (err) {
      setError(err.message || 'Failed to load event details');
    }
  };

  const fetchApplications = async () => {
    try {
      // Fetch volunteer applications
      const volunteerApps = await apiFetch(`/api/Volunteer/applications/${eventId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Ensure applicationType is set for volunteer applications
      const volunteerAppsWithType = volunteerApps.map(app => ({
        ...app,
        applicationType: 'Volunteer'
      }));
      
      setVolunteerApplications(volunteerAppsWithType);

      // Fetch attendee requests
      const attendeeReqs = await apiFetch(`/api/Attendee/requests/${eventId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Ensure applicationType is set for attendee requests
      const attendeeReqsWithType = attendeeReqs.map(req => ({
        ...req,
        applicationType: 'Attendee'
      }));
      
      setAttendeeRequests(attendeeReqsWithType);
    } catch (err) {
      console.error('Failed to fetch applications:', err);
      setError(err.message || 'Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  // Check if user has permission to manage this event
  const hasPermission = () => {
  if (!event || !user) return false;

  const isAdmin = user.role === "Admin";
  const isEventCreator = event.adminId === user.userId;
  const isProposalStudent = event.proposalStudentId === user.userId;

  return isAdmin || isEventCreator || isProposalStudent;
};


  useEffect(() => {
    fetchEventData();
    fetchApplications();
  }, [eventId, token]);

  // Redirect if user doesn't have permission
  if (event && user && !hasPermission()) {
    console.log(user.role, event);
    return <div className="error">You don't have permission to manage applications for this event.</div>;
  }

  const handleAcceptVolunteer = async (applicationId) => {
    try {
      await apiFetch(`/api/Volunteer/accept/${applicationId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });
      
      // Refresh applications
      fetchApplications();
    } catch (err) {
      setError(err.message || 'Failed to accept volunteer application');
    }
  };

  const handleRejectVolunteer = async (applicationId) => {
    try {
      await apiFetch(`/api/Volunteer/reject/${applicationId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });
      
      // Refresh applications
      fetchApplications();
    } catch (err) {
      setError(err.message || 'Failed to reject volunteer application');
    }
  };

  const handleAcceptAttendee = async (requestId) => {
    try {
      await apiFetch(`/api/Attendee/accept/${requestId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });
      
      // Refresh requests
      fetchApplications();
    } catch (err) {
      setError(err.message || 'Failed to accept attendee request');
    }
  };

  const handleRejectAttendee = async (requestId) => {
    try {
      await apiFetch(`/api/Attendee/reject/${requestId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
      });
      
      // Refresh requests
      fetchApplications();
    } catch (err) {
      setError(err.message || 'Failed to reject attendee request');
    }
  };

  const handleViewApplication = (application) => {
    setSelectedApplication(application);
  };

  const closeApplicationDetails = () => {
    setSelectedApplication(null);
  };

  if (loading) return <div className="loading">Loading applications...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!event) return <div className="error">Event not found</div>;

  return (
    <div className="manage-applications-page">
      <button className="back-button" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <div className="manage-applications-container">
        <div className="page-header">
          <h1>Manage Applications for {event.title}</h1>
          <p className="page-subtitle">Review and manage volunteer applications and attendee requests</p>
        </div>

        {selectedApplication ? (
          <div className="application-details-modal">
            <div className="modal-content">
              <div className="modal-header">
                <h2>Application Details</h2>
                <button className="modal-close" onClick={closeApplicationDetails}>×</button>
              </div>
              <div className="modal-body">
                <div className="application-info">
                  <div className="user-info">
                    <h3>{selectedApplication.user?.fullName || 'Unknown User'}</h3>
                    <p className="user-email">{selectedApplication.user?.email || 'Email not available'}</p>
                  </div>
                  <div className="application-meta">
                    <p><strong>Status:</strong> 
                      <span className={`badge ${selectedApplication.status?.toLowerCase()}`}>
                        {selectedApplication.status}
                      </span>
                    </p>
                    <p><strong>Type:</strong> {selectedApplication.applicationType || 'Unknown'}</p>
                    <p><strong>Applied on:</strong> {new Date(selectedApplication.appliedAt || selectedApplication.requestedAt).toLocaleString()}</p>
                  </div>
                </div>

                {selectedApplication.answers && selectedApplication.answers.length > 0 ? (
                  <div className="answers-section">
                    <h3>Survey Answers</h3>
                    <div className="answers-list">
                      {selectedApplication.answers.map((answer, index) => (
                        <div key={answer.answerId || index} className="answer-item">
                          <p className="question-text"><strong>{answer.question?.content || 'Question'}:</strong></p>
                          <p className="answer-content">{answer.content || 'No answer provided'}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="no-answers">
                    <p>No survey answers provided for this application.</p>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button className="button secondary" onClick={closeApplicationDetails}>
                  Close
                </button>
              </div>
            </div>
          </div>
        ) : null}

        <div className="applications-section">
          {/* Volunteer Applications */}
          <div className="section">
            <div className="section-header">
              <h2>Volunteer Applications <span className="count-badge">({volunteerApplications.length})</span></h2>
            </div>
            {volunteerApplications.length === 0 ? (
              <div className="no-applications-card">
                <p className="no-applications-text">No volunteer applications yet.</p>
              </div>
            ) : (
              <div className="applications-grid">
                {volunteerApplications.map(application => (
                  <div key={application.applicationId} className="application-card">
                    <div className="application-header">
                      <div className="user-avatar">
                        <span className="avatar-initial">
                          {application.user?.fullName ? application.user.fullName.charAt(0).toUpperCase() : '?'}
                        </span>
                      </div>
                      <div className="user-info">
                        <h3 className="user-name">{application.user?.fullName || 'Unknown User'}</h3>
                        <p className="user-email">{application.user?.email || 'Email not available'}</p>
                      </div>
                      <span className={`status-badge ${application.status?.toLowerCase()}`}>
                        {application.status}
                      </span>
                    </div>
                    <div className="application-details">
                      <p className="application-date">Applied on: {new Date(application.appliedAt).toLocaleDateString()}</p>
                      {application.answers && application.answers.length > 0 && (
                        <p className="answers-count">Survey answers: {application.answers.length} question(s)</p>
                      )}
                    </div>
                    <div className="application-actions">
                      <button 
                        className="button secondary small"
                        onClick={() => handleViewApplication(application)}
                      >
                        View Details
                      </button>
                      {application.status === 'Pending' && (
                        <div className="action-buttons">
                          <button 
                            className="button success small"
                            onClick={() => handleAcceptVolunteer(application.applicationId)}
                          >
                            Accept
                          </button>
                          <button 
                            className="button danger small"
                            onClick={() => handleRejectVolunteer(application.applicationId)}
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Attendee Requests */}
          <div className="section">
            <div className="section-header">
              <h2>Attendee Requests <span className="count-badge">({attendeeRequests.length})</span></h2>
            </div>
            {attendeeRequests.length === 0 ? (
              <div className="no-applications-card">
                <p className="no-applications-text">No attendee requests yet.</p>
              </div>
            ) : (
              <div className="applications-grid">
                {attendeeRequests.map(request => (
                  <div key={request.id} className="application-card">
                    <div className="application-header">
                      <div className="user-avatar">
                        <span className="avatar-initial">
                          {request.user?.fullName ? request.user.fullName.charAt(0).toUpperCase() : '?'}
                        </span>
                      </div>
                      <div className="user-info">
                        <h3 className="user-name">{request.user?.fullName || 'Unknown User'}</h3>
                        <p className="user-email">{request.user?.email || 'Email not available'}</p>
                      </div>
                      <span className={`status-badge ${request.status?.toLowerCase()}`}>
                        {request.status}
                      </span>
                    </div>
                    <div className="application-details">
                      <p className="application-date">Requested on: {new Date(request.requestedAt).toLocaleDateString()}</p>
                      {request.answers && request.answers.length > 0 && (
                        <p className="answers-count">Survey answers: {request.answers.length} question(s)</p>
                      )}
                    </div>
                    <div className="application-actions">
                      <button 
                        className="button secondary small"
                        onClick={() => handleViewApplication(request)}
                      >
                        View Details
                      </button>
                      {request.status === 'Pending' && (
                        <div className="action-buttons">
                          <button 
                            className="button success small"
                            onClick={() => handleAcceptAttendee(request.id)}
                          >
                            Accept
                          </button>
                          <button 
                            className="button danger small"
                            onClick={() => handleRejectAttendee(request.id)}
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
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