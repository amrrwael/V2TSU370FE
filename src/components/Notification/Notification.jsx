import React, { useState, useEffect } from 'react';
import { useApi } from '../../hooks/useApi';
import { useAuth } from '../../context/AuthContext';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { ErrorDisplay } from '../common/ErrorDisplay';
import { FaBell, FaCheck, FaTrash, FaTimes, FaExternalLinkAlt, FaRegClock, FaRegCheckCircle, FaRegCalendarAlt, FaExclamationTriangle, FaRegEnvelope, FaTrophy, FaUsers, FaThumbsUp, FaComment, FaFileAlt } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

export default function Notifications() {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('all'); // 'all', 'unread', 'read'
  const [expandedNotification, setExpandedNotification] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);

  const { data, loading, error, refetch } = useApi(
    async () => {
      if (!token) return [];
      try {
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/Notification?unreadOnly=${filter === 'unread'}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        if (!response.ok) throw new Error('Failed to fetch notifications');
        return await response.json();
      } catch (err) {
        console.error('Notification fetch error:', err);
        throw err;
      }
    },
    [token, filter]
  );

  const { data: unreadCount, refetch: refetchUnreadCount } = useApi(
    async () => {
      if (!token) return 0;
      try {
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/Notification/unread-count`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
        if (!response.ok) throw new Error('Failed to fetch unread count');
        const result = await response.json();
        return result.count || 0;
      } catch (err) {
        console.error('Unread count fetch error:', err);
        return 0;
      }
    },
    [token]
  );

  useEffect(() => {
    if (data) {
      setNotifications(data);
    }
  }, [data]);

  const markAsRead = async (notificationId) => {
    try {
      await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/Notification/${notificationId}/mark-read`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      setNotifications(prev => prev.map(notif => 
        notif.notificationId === notificationId 
          ? { ...notif, isRead: true, readAt: new Date().toISOString() }
          : notif
      ));
      refetchUnreadCount();
    } catch (err) {
      console.error('Failed to mark as read:', err);
    }
  };

  const markAllAsRead = async () => {
    try {
      await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/Notification/mark-all-read`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      setNotifications(prev => prev.map(notif => ({
        ...notif,
        isRead: true,
        readAt: new Date().toISOString()
      })));
      refetchUnreadCount();
    } catch (err) {
      console.error('Failed to mark all as read:', err);
    }
  };

  const deleteNotification = async (notificationId) => {
    try {
      // Note: You'll need to add a delete endpoint to your NotificationController
      await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/Notification/${notificationId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      setNotifications(prev => prev.filter(notif => notif.notificationId !== notificationId));
      setShowDeleteConfirm(null);
      refetchUnreadCount();
    } catch (err) {
      console.error('Failed to delete notification:', err);
    }
  };

  const getCategoryIcon = (category) => {
    switch (category?.toLowerCase()) {
      case 'event':
        return <FaRegCalendarAlt className="notification-category-icon" />;
      case 'eventfeedback':
        return <FaFileAlt className="notification-category-icon" />;
      case 'application':
        return <FaRegCheckCircle className="notification-category-icon" />;
      case 'achievement':
        return <FaTrophy className="notification-category-icon" />;
      case 'social':
        return <FaUsers className="notification-category-icon" />;
      case 'eventproposal':
        return <FaRegCalendarAlt className="notification-category-icon" />;
      case 'system':
        return <FaExclamationTriangle className="notification-category-icon" />;
      case 'message':
        return <FaRegEnvelope className="notification-category-icon" />;
      default:
        return <FaBell className="notification-category-icon" />;
    }
  };

  const getCategoryColor = (category) => {
    switch (category?.toLowerCase()) {
      case 'event':
        return 'var(--primary-500)';
      case 'eventfeedback':
        return 'var(--info-600)';
      case 'application':
        return 'var(--success-500)';
      case 'achievement':
        return 'var(--warning-600)';
      case 'social':
        return 'var(--purple-500)';
      case 'eventproposal':
        return 'var(--primary-400)';
      case 'system':
        return 'var(--warning-500)';
      case 'message':
        return 'var(--info-500)';
      default:
        return 'var(--text-secondary)';
    }
  };

  const handleNotificationClick = (notification) => {
    // Mark as read if unread
    if (!notification.isRead) {
      markAsRead(notification.notificationId);
    }

    // Navigate based on notification category and related type
    switch (notification.category?.toLowerCase()) {
      case 'eventfeedback':
  // For post-event feedback surveys
  if (notification.relatedType === 'Survey' && notification.relatedId) {
    navigate(`/surveys/${notification.relatedId}`);
  } else if (notification.relatedId) {
    // Fallback to event if survey ID not available
    navigate(`/events/${notification.relatedId}/feedback`);
  }
  break;

      case 'social':
        // For social interactions (likes, comments, replies)
        if (notification.relatedType === 'Post' && notification.relatedId) {
          navigate(`/posts/${notification.relatedId}`);
        } else if (notification.relatedType === 'Comment' && notification.relatedId) {
          // Navigate to the post that contains this comment
          navigate(`/posts?comment=${notification.relatedId}`);
        } else if (notification.relatedId) {
          navigate(`/posts/${notification.relatedId}`);
        }
        break;

      case 'eventproposal':
        // For event proposal status updates
        if (notification.relatedType === 'EventProposal' && notification.relatedId) {
          navigate(`/event-proposals/${notification.relatedId}`);
        } else if (notification.relatedId) {
          navigate(`/event-proposals`);
        }
        break;

      case 'application':
        // For volunteer/attendee application status updates
        if (notification.relatedType === 'Application' && notification.relatedId) {
          // You might need to fetch application details first
          navigate(`/applications/${notification.relatedId}`);
        } else if (notification.relatedId) {
          // Navigate to events page or my-applications
          navigate(`/my-applications`);
        }
        break;

      case 'achievement':
        // For achievement unlocks
        if (notification.relatedType === 'Achievement' && notification.relatedId) {
          navigate(`/profile/achievements/${notification.relatedId}`);
        } else {
          navigate(`/profile/achievements`);
        }
        break;

      case 'event':
        // For event-related notifications
        if (notification.relatedType === 'Event' && notification.relatedId) {
          navigate(`/events/${notification.relatedId}`);
        } else if (notification.relatedId) {
          navigate(`/events/${notification.relatedId}`);
        } else {
          navigate('/events');
        }
        break;

      default:
        // Default navigation for unknown types
        if (notification.relatedType === 'Event' && notification.relatedId) {
          navigate(`/events/${notification.relatedId}`);
        } else if (notification.relatedType === 'Survey' && notification.relatedId) {
          navigate(`/surveys/${notification.relatedId}`);
        } else if (notification.relatedType === 'Application' && notification.relatedId) {
          navigate(`/my-applications`);
        } else if (notification.relatedId) {
          // Generic fallback - try to guess based on ID pattern
          if (notification.relatedId.toString().includes('event')) {
            navigate('/events');
          } else if (notification.relatedId.toString().includes('survey')) {
            navigate('/surveys');
          } else {
            navigate('/dashboard');
          }
        }
        break;
    }
    
    // Toggle expanded view
    setExpandedNotification(
      expandedNotification === notification.notificationId 
        ? null 
        : notification.notificationId
    );
  };

  const getNotificationActionText = (notification) => {
    switch (notification.category?.toLowerCase()) {
      case 'eventfeedback':
        return 'Provide Feedback';
      case 'social':
        if (notification.title?.toLowerCase().includes('like')) {
          return 'View Post';
        } else if (notification.title?.toLowerCase().includes('comment') || 
                   notification.title?.toLowerCase().includes('reply')) {
          return 'View Conversation';
        }
        return 'View Activity';
      case 'eventproposal':
        return 'View Proposal';
      case 'application':
        return 'View Application';
      case 'achievement':
        return 'View Achievement';
      case 'event':
        return 'View Event';
      default:
        return `View ${notification.relatedType || 'Details'}`;
    }
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: diffDays > 365 ? 'numeric' : undefined
    });
  };

  const filteredNotifications = notifications.filter(notif => {
    if (filter === 'unread') return !notif.isRead;
    if (filter === 'read') return notif.isRead;
    return true;
  });

  return (
    <div className="notifications-page">
      <div className="notifications-header">
        <div className="header-content">
          <h1>
            <FaBell className="header-icon" />
            Notifications
            {unreadCount > 0 && (
              <span className="unread-badge">
                {unreadCount}
              </span>
            )}
          </h1>
          <p className="header-description">
            Stay updated with your latest activity and announcements
          </p>
        </div>

        <div className="header-actions">
          <div className="filter-buttons">
            <button
              className={`filter-button ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              All
            </button>
            <button
              className={`filter-button ${filter === 'unread' ? 'active' : ''}`}
              onClick={() => setFilter('unread')}
            >
              Unread
              {unreadCount > 0 && (
                <span className="filter-count">{unreadCount}</span>
              )}
            </button>
            <button
              className={`filter-button ${filter === 'read' ? 'active' : ''}`}
              onClick={() => setFilter('read')}
            >
              Read
            </button>
          </div>

          {filteredNotifications.some(n => !n.isRead) && (
            <button 
              className="button secondary mark-all-read-button"
              onClick={markAllAsRead}
            >
              <FaCheck /> Mark all as read
            </button>
          )}
        </div>
      </div>

      {loading && <LoadingSpinner text="Loading notifications..." />}
      
      {error && (
        <ErrorDisplay 
          error={error} 
          onRetry={refetch}
          message="Failed to load notifications"
        />
      )}

      {!loading && !error && (
        <div className="notifications-container">
          {filteredNotifications.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <FaBell />
              </div>
              <h3>No notifications</h3>
              <p>
                {filter === 'all' 
                  ? "You don't have any notifications yet."
                  : filter === 'unread'
                  ? "You're all caught up! No unread notifications."
                  : "No read notifications found."
                }
              </p>
            </div>
          ) : (
            <div className="notifications-list">
              {filteredNotifications.map((notification) => (
                <div
                  key={notification.notificationId}
                  className={`notification-card ${notification.isRead ? 'read' : 'unread'} ${
                    expandedNotification === notification.notificationId ? 'expanded' : ''
                  }`}
                  onClick={() => handleNotificationClick(notification)}
                >
                  <div className="notification-content">
                    <div className="notification-header">
                      <div 
                        className="notification-category"
                        style={{ color: getCategoryColor(notification.category) }}
                      >
                        {getCategoryIcon(notification.category)}
                        <span className="category-text">
                          {notification.category || 'Notification'}
                        </span>
                      </div>
                      
                      <div className="notification-time">
                        <FaRegClock className="time-icon" />
                        {formatTime(notification.createdAt)}
                      </div>
                    </div>

                    <div className="notification-body">
                      <h4 className="notification-title">
                        {notification.title}
                        {!notification.isRead && (
                          <span className="unread-indicator"></span>
                        )}
                      </h4>
                      
                      <p className="notification-message">
                        {notification.message}
                      </p>

                      {expandedNotification === notification.notificationId && (
                        <div className="notification-details">
                          <div className="detail-item">
                            <strong>Sent:</strong>
                            <span>
                              {new Date(notification.createdAt).toLocaleString()}
                            </span>
                          </div>
                          
                          {notification.readAt && (
                            <div className="detail-item">
                              <strong>Read:</strong>
                              <span>
                                {new Date(notification.readAt).toLocaleString()}
                              </span>
                            </div>
                          )}

                          {(notification.relatedType || notification.relatedId) && (
                            <div className="related-link">
                              <button
                                className="button link-button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleNotificationClick(notification);
                                }}
                              >
                                <FaExternalLinkAlt /> 
                                {getNotificationActionText(notification)}
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="notification-actions">
                      {!notification.isRead && (
                        <button
                          className="icon-button mark-read-button"
                          onClick={(e) => {
                            e.stopPropagation();
                            markAsRead(notification.notificationId);
                          }}
                          title="Mark as read"
                        >
                          <FaCheck />
                        </button>
                      )}
                      
                      <button
                        className="icon-button delete-button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowDeleteConfirm(notification.notificationId);
                        }}
                        title="Delete notification"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>

                  {showDeleteConfirm === notification.notificationId && (
                    <div className="delete-confirmation" onClick={e => e.stopPropagation()}>
                      <p>Delete this notification?</p>
                      <div className="confirmation-buttons">
                        <button
                          className="button secondary"
                          onClick={() => setShowDeleteConfirm(null)}
                        >
                          Cancel
                        </button>
                        <button
                          className="button error"
                          onClick={() => deleteNotification(notification.notificationId)}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}