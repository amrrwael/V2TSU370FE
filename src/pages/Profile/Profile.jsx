import React, { useEffect, useState } from 'react';
import { apiFetch } from '../../Services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { EventCard } from '../../components/events/EventCard.jsx';
import '../../styles/Profile.css';

// SVG Icons matching Posts.jsx style
const Icons = {
  Heart: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  ),
  HeartFilled: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  ),
  Comment: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  ),
  Calendar: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
      <line x1="16" y1="2" x2="16" y2="6"></line>
      <line x1="8" y1="2" x2="8" y2="6"></line>
      <line x1="3" y1="10" x2="21" y2="10"></line>
    </svg>
  ),
  Trophy: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M12 15a6 6 0 0 0 6-6V3H6v6a6 6 0 0 0 6 6z" />
      <path d="M12 15v6" />
      <path d="M9 21h6" />
      <path d="M6 3h12" />
    </svg>
  ),
  Coins: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="9" />
      <path d="M9 9h.01" />
      <path d="M15 9h.01" />
      <path d="M9 15h6" />
      <path d="M12 12h.01" />
    </svg>
  )
};

export default function Profile() {
  const { token, user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProfile();
  }, [token]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const data = await apiFetch('/api/Auth/profile/extended', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(data);
    } catch (err) {
      setError(err.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  // Get user initials for avatar
  const getUserInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) return (
    <div className="loading-container">
      <div className="loading-spinner"></div>
      <p className="loading-text">Loading profile...</p>
    </div>
  );
  
  if (error) return (
    <div className="error-container">
      <div className="error-icon">⚠️</div>
      <div className="error-content">
        <h3>Error Loading Profile</h3>
        <p>{error}</p>
        <button className="button primary" onClick={fetchProfile}>
          Try Again
        </button>
      </div>
    </div>
  );
  
  if (!profile) return (
    <div className="empty-state">
      <div className="empty-state-icon">👤</div>
      <h3>No profile data available</h3>
      <p>Unable to load profile information</p>
    </div>
  );

  return (
    <div className="profile-page">
      <h2>User Profile</h2>
      
      {/* Profile Header */}
      <div className="profile-header">
        <div className="profile-avatar">
          {getUserInitials(profile.fullName)}
        </div>
        <div className="profile-info">
          <h3>{profile.fullName}</h3>
          <p><strong>Email:</strong> {profile.email}</p>
          
          <div className="profile-stats">
            <div className="stat-item">
              <span className="stat-number">{profile.coinBalance || 0}</span>
              <span className="stat-label">Coins</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">{profile.registeredEvents?.length || 0}</span>
              <span className="stat-label">Events</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">{profile.posts?.length || 0}</span>
              <span className="stat-label">Posts</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">{profile.achievements?.length || 0}</span>
              <span className="stat-label">Achievements</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Registered Events */}
      <div className="profile-section">
        <div className="section-header">
          <h3>
            <Icons.Calendar /> Registered Events
          </h3>
        </div>
        
        {profile.registeredEvents?.length > 0 ? (
          <div className="registered-events-grid">
            {profile.registeredEvents.map((registration) => {
              // Transform registration data to match EventCard format
              const eventData = {
                eventId: registration.eventId || registration.event?.eventId,
                title: registration.eventTitle || registration.event?.title,
                description: registration.event?.description,
                startDate: registration.eventDate || registration.event?.startDate,
                startTime: registration.event?.startTime,
                endTime: registration.event?.endTime,
                coverImageUrl: registration.event?.coverImageUrl,
                status: registration.status || registration.event?.status,
                enableVolunteering: registration.event?.enableVolunteering,
                enableQrCheckIn: registration.event?.enableQrCheckIn,
                enableCoinReward: registration.event?.enableCoinReward,
                coinRewardAmount: registration.event?.coinRewardAmount
              };
              
              return (
                <EventCard 
                  key={registration.eventRegistrationId || registration.eventId}
                  event={eventData}
                />
              );
            })}
          </div>
        ) : (
          <div className="no-events">
            <h3>No events registered yet</h3>
            <p>Register for events to see them here!</p>
          </div>
        )}
      </div>
      
      {/* User Posts */}
      <div className="profile-section">
        <div className="section-header">
          <h3>
            <Icons.Comment /> My Posts
          </h3>
        </div>
        
        {profile.posts?.length > 0 ? (
          <div className="user-posts-grid">
            {profile.posts.map((post) => (
              <div key={post.postId} className="user-post-card">
                <div className="user-post-header">
                  <h4 className="text-truncate">{post.eventTitle || 'Event'}</h4>
                  <span className="user-post-time">{formatDate(post.createdAt)}</span>
                </div>
                <div className="user-post-content">
                  {post.content}
                </div>
                <div className="user-post-stats">
                  <div className={`stat ${post.userHasLiked ? 'liked' : ''}`}>
                    {post.userHasLiked ? <Icons.HeartFilled /> : <Icons.Heart />}
                    {post.likesCount || 0} likes
                  </div>
                  <div className="stat">
                    <Icons.Comment />
                    {post.commentsCount || 0} comments
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-posts">
            <h3>No posts yet</h3>
            <p>Start sharing your thoughts about events!</p>
          </div>
        )}
      </div>
      
      {/* Achievements */}
      <div className="profile-section">
        <div className="section-header">
          <h3>
            <Icons.Trophy /> Achievements
          </h3>
        </div>
        
        {profile.achievements?.length > 0 ? (
          <div className="achievements-grid">
            {profile.achievements.map((achievement) => (
              <div key={achievement.id} className="achievement-card">
                <div className="achievement-header">
                  <div className="achievement-image">
                    {achievement.achievement?.imageUrl ? (
                      <img 
                        src={`${import.meta.env.VITE_API_BASE_URL || ''}${achievement.achievement.imageUrl}`} 
                        alt={achievement.achievement.name}
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.parentElement.textContent = '🏆';
                        }}
                      />
                    ) : (
                      <span>🏆</span>
                    )}
                  </div>
                  <h4 className="achievement-title text-truncate">
                    {achievement.achievement?.name || 'Achievement'}
                  </h4>
                </div>
                <div className="achievement-description">
                  {achievement.achievement?.description || 'No description provided'}
                </div>
                <div className="achievement-footer">
                  <p className="awarded-date">
                    Awarded: {formatDate(achievement.awardedAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="no-achievements">
            <h3>No achievements yet</h3>
            <p>Participate in events to earn achievements!</p>
          </div>
        )}
      </div>
    </div>
  );
}