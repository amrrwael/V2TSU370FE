import React, { useEffect, useState, useRef } from 'react';
import { apiFetch } from '../../Services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import '../../styles/Posts.css';

// SVG Icons
const Icons = {
  Calendar: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
      <line x1="16" y1="2" x2="16" y2="6"></line>
      <line x1="8" y1="2" x2="8" y2="6"></line>
      <line x1="3" y1="10" x2="21" y2="10"></line>
    </svg>
  ),
  User: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="8" r="4" />
      <path d="M6 21c0-2.8 2.2-5 5-5h2c2.8 0 5 2.2 5 5" />
    </svg>
  ),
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
  Reply: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      <path d="M9 10l3-3-3-3" />
    </svg>
  ),
  Send: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  ),
  Search: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  Image: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  )
};

export default function Posts() {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newPostContent, setNewPostContent] = useState('');
  const [events, setEvents] = useState([]);
  const [eventMap, setEventMap] = useState({}); // Store event details for posts
  const [selectedEventId, setSelectedEventId] = useState('');
  const [selectedEventTitle, setSelectedEventTitle] = useState('');
  const [expandedComments, setExpandedComments] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    fetchPosts();
    // Don't fetch all events on initial load, just when searching
  }, [token]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleEventClick = (eventId) => {
    if (eventId) {
      navigate(`/events/${eventId}`);
    }
  };

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const data = await apiFetch('/api/Post', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const postsData = Array.isArray(data) ? data : [];
      setPosts(postsData);
      
      // Extract unique event IDs from posts
      const eventIds = [...new Set(postsData.map(post => post.eventId))];
      
      // Fetch event details for all posts
      fetchEventsForPosts(eventIds);
      
    } catch (err) {
      setError(err.message || 'Failed to load posts');
    } finally {
      setLoading(false);
    }
  };

  const fetchEventsForPosts = async (eventIds) => {
    try {
      // Create a map to store event details
      const eventDetailsMap = {};
      
      // Fetch each event's details
      for (const eventId of eventIds) {
        try {
          const eventData = await apiFetch(`/api/Event/${eventId}`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          eventDetailsMap[eventId] = eventData;
        } catch (err) {
          console.warn(`Failed to fetch event ${eventId}:`, err);
          // Use fallback data
          eventDetailsMap[eventId] = {
            eventId,
            title: 'Event',
            startDate: new Date().toISOString(),
            coverImageUrl: null
          };
        }
      }
      
      setEventMap(eventDetailsMap);
    } catch (err) {
      console.error('Failed to fetch event details:', err);
    }
  };

  const fetchEvents = async (query = "") => {
    if (!query.trim()) {
      setEvents([]);
      return;
    }
    
    try {
      setSearchLoading(true);
      const data = await apiFetch(`/api/Post/event-search?q=${encodeURIComponent(query)}&limit=10`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEvents(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to search events:", err);
      setEvents([]);
      // Try alternative endpoint if the main one fails
      try {
        const altData = await apiFetch(`/api/Event?search=${encodeURIComponent(query)}&limit=10`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setEvents(Array.isArray(altData) ? altData : []);
      } catch (altErr) {
        console.error("Alternative search also failed:", altErr);
      }
    } finally {
      setSearchLoading(false);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!newPostContent.trim() || !selectedEventId) return;

    try {
      const newPost = await apiFetch('/api/Post', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          eventId: selectedEventId,
          content: newPostContent
        })
      });

      // Add the event details to the new post
      if (eventMap[selectedEventId]) {
        newPost.eventDetails = eventMap[selectedEventId];
      }

      // Add the new post to the beginning of the list
      setPosts(prev => [newPost, ...prev]);
      
      setNewPostContent('');
      setSelectedEventId('');
      setSelectedEventTitle('');
      setSearchTerm('');
      setEvents([]);
    } catch (err) {
      setError(err.message || 'Failed to create post');
    }
  };

  const handleLikePost = async (postId, isLiked) => {
    try {
      if (isLiked) {
        await apiFetch(`/api/Post/${postId}/likes`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await apiFetch(`/api/Post/${postId}/likes`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      fetchPosts();
    } catch (err) {
      setError(err.message || 'Failed to like/unlike post');
    }
  };

  const toggleComments = (postId) => {
    setExpandedComments((prev) => ({
      ...prev,
      [postId]: !prev[postId]
    }));
  };

  // Get event details for a post
  const getEventForPost = (post) => {
    // First check if we have event details in the post itself
    if (post.eventDetails) {
      return post.eventDetails;
    }
    
    // Then check our event map
    if (eventMap[post.eventId]) {
      return eventMap[post.eventId];
    }
    
    // Fallback to basic info from post
    return {
      eventId: post.eventId,
      title: post.eventTitle || 'Event',
      startDate: post.eventStartDate || new Date().toISOString(),
      coverImageUrl: null
    };
  };

  // Generate user initials for avatar
  const getUserInitials = (userId) => {
    return userId ? userId.substring(0, 2).toUpperCase() : 'US';
  };

  // Format date relative or absolute
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) {
      return `${diffMins}m ago`;
    } else if (diffHours < 24) {
      return `${diffHours}h ago`;
    } else if (diffDays < 7) {
      return `${diffDays}d ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  // Handle event selection from dropdown
  const handleEventSelect = (event) => {
    setSelectedEventId(event.eventId);
    setSelectedEventTitle(event.title);
    setSearchTerm(event.title);
    setDropdownOpen(false);
  };

  if (loading) return (
    <div className="loading-container">
      <div className="loading-spinner"></div>
      <p className="loading-text">Loading posts...</p>
    </div>
  );
  
  if (error) return <div className="error-container">{error}</div>;

  return (
    <div className="posts-page">
      <h2>Community Posts</h2>

      {/* Create Post Form */}
      <div className="create-post-form">
        <form onSubmit={handleCreatePost}>
          <div className="form-group" ref={dropdownRef}>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                placeholder="Search events to post about..."
                value={searchTerm}
                onChange={(e) => {
                  const value = e.target.value;
                  setSearchTerm(value);
                  if (value.trim()) {
                    fetchEvents(value);
                    setDropdownOpen(true);
                  } else {
                    setEvents([]);
                    setDropdownOpen(false);
                  }
                }}
                onFocus={() => {
                  if (searchTerm.trim() && events.length > 0) {
                    setDropdownOpen(true);
                  }
                }}
                className="event-search-input"
                style={{ paddingLeft: '40px' }}
              />
              <div style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#666'
              }}>
                <Icons.Search />
              </div>
            </div>
            
            {dropdownOpen && (
              <ul className="event-dropdown">
                {searchLoading ? (
                  <li style={{ textAlign: 'center', color: '#666' }}>
                    Searching...
                  </li>
                ) : events.length > 0 ? (
                  events.map((event) => (
                    <li
                      key={event.eventId}
                      onClick={() => handleEventSelect(event)}
                    >
                      {event.coverImageUrl ? (
                        <img
                          src={`${import.meta.env.VITE_API_BASE_URL || ''}${event.coverImageUrl}`}
                          alt={event.title}
                          className="event-image-preview"
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="event-image-preview" style={{
                          backgroundColor: '#f0f0f0',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#999'
                        }}>
                          <Icons.Calendar />
                        </div>
                      )}
                      <div className="event-dropdown-item-content">
                        <span className="event-dropdown-title">{event.title}</span>
                        <span className="event-dropdown-date">
                          <Icons.Calendar /> {new Date(event.startDate).toLocaleDateString()}
                        </span>
                      </div>
                    </li>
                  ))
                ) : searchTerm.trim() ? (
                  <li style={{ textAlign: 'center', color: '#666', fontStyle: 'italic' }}>
                    No events found for "{searchTerm}"
                  </li>
                ) : null}
                
                {selectedEventId && (
                  <li style={{
                    borderTop: '1px solid #eee',
                    marginTop: '8px',
                    paddingTop: '8px',
                    fontWeight: 'bold',
                    color: '#4CAF50'
                  }}>
                    <div className="event-dropdown-item-content">
                      <span className="event-dropdown-title">Selected: {selectedEventTitle}</span>
                      <span style={{ fontSize: '12px', color: '#666' }}>
                        Ready to post about this event
                      </span>
                    </div>
                  </li>
                )}
              </ul>
            )}
          </div>

          <textarea
            value={newPostContent}
            onChange={(e) => setNewPostContent(e.target.value)}
            placeholder="What's on your mind about this event?"
            rows="4"
            className="post-textarea"
          />
          <button 
            type="submit" 
            disabled={!selectedEventId || !newPostContent.trim()}
          >
            <Icons.Send /> Post
          </button>
        </form>
      </div>

      {/* Posts List */}
      <div className="posts-list">
        {posts.map((post) => {
          const event = getEventForPost(post);
          
          return (
            <div key={post.postId} className="post-card">
              {/* Post Header */}
              <div className="post-header">
                <div className="post-user-info">
                  <div className="user-avatar">
                    {getUserInitials(post.createdById)}
                  </div>
                  <div>
                    <div className="user-name">
                      User {post.createdById ? post.createdById.substring(0, 8) : 'Anonymous'}
                    </div>
                    <div className="post-time">
                      {formatDate(post.createdAt)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Event Information */}
              <div className="post-content">
                <p>{post.content}</p>
              </div>
              {event && (
                <div 
                  className="post-event-info"
                  onClick={() => handleEventClick(event.eventId)}
                  style={{
                    cursor: 'pointer', // Add pointer cursor
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  {event.coverImageUrl ? (
                    <img
                      src={`${import.meta.env.VITE_API_BASE_URL || ''}${event.coverImageUrl}`}
                      alt={event.title}
                      className="event-image"
                      onError={(e) => {
                        e.target.style.display = 'none';
                        // Show a placeholder instead
                        const parent = e.target.parentElement;
                        const placeholder = parent.querySelector('.event-image-placeholder');
                        if (placeholder) placeholder.style.display = 'flex';
                      }}
                    />
                  ) : null}
                  
                  {/* Add placeholder that's always there */}
                  <div 
                    className="event-image-placeholder"
                    style={{
                      display: event.coverImageUrl ? 'none' : 'flex',
                      width: '60px',
                      height: '60px',
                      borderRadius: '8px',
                      background: 'var(--primary-50)',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--primary-500)',
                      border: '1px solid var(--primary-200)',
                      flexShrink: 0
                    }}
                  >
                    <Icons.Calendar />
                  </div>
                  
                  <div className="event-details">
                    <h4 className="text-truncate" style={{ color: 'var(--primary-600)' }}>
                      {event.title}
                     
                    </h4>
                    <div className="event-date" style={{ color: 'var(--primary-500)' }}>
                      <Icons.Calendar />
                      {new Date(event.startDate).toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </div>
                  </div>
                  
                  {/* Add a small arrow indicator */}
                  <div style={{
                    marginLeft: 'auto',
                    color: 'var(--primary-400)',
                    display: 'flex',
                    alignItems: 'center'
                  }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M5 12h14M12 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              )}
              {/* Post Content */}


              {/* Post Actions */}
              <div className="post-actions">
                <button
                  onClick={() => handleLikePost(post.postId, post.userHasLiked)}
                  className={post.userHasLiked ? 'liked' : ''}
                >
                  {post.userHasLiked ? <Icons.HeartFilled /> : <Icons.Heart />}
                  Like ({post.likesCount || 0})
                </button>
                <button onClick={() => toggleComments(post.postId)}>
                  <Icons.Comment />
                  Comment ({post.commentsCount || 0})
                </button>
              </div>

              {/* Comments Section */}
              {expandedComments[post.postId] && (
                <div className="comments-section">
                  <CommentsSection postId={post.postId} token={token} />
                </div>
              )}
            </div>
          );
        })}

        {posts.length === 0 && (
          <div className="no-posts">
            <h3>No posts yet</h3>
            <p>Be the first to share your thoughts about an event!</p>
          </div>
        )}
      </div>
    </div>
  );
}

// =============================
// Comments Section Component
// =============================
function CommentsSection({ postId, token }) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyContent, setReplyContent] = useState('');

  useEffect(() => {
    fetchComments();
  }, [postId]);

  const fetchComments = async () => {
    try {
      setLoading(true);
      const data = await apiFetch(`/api/Post/${postId}/comments`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setComments(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Failed to load comments');
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const response = await apiFetch(`/api/Post/${postId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          postId,
          content: newComment
        })
      });

      setComments((prev) => [...prev, response]);
      setNewComment('');
    } catch (err) {
      setError(err.message || 'Failed to add comment');
    }
  };

  const handleAddReply = async (e) => {
    e.preventDefault();
    if (!replyContent.trim() || !replyingTo) return;

    try {
      const response = await apiFetch(`/api/Post/${postId}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          postId,
          parentCommentId: replyingTo,
          content: replyContent
        })
      });

      setComments((prev) =>
        prev.map((comment) =>
          comment.commentId === replyingTo
            ? { ...comment, replies: [...(comment.replies || []), response] }
            : comment
        )
      );

      setReplyContent('');
      setReplyingTo(null);
    } catch (err) {
      setError(err.message || 'Failed to add reply');
    }
  };

  const handleLikeComment = async (commentId, isLiked) => {
    try {
      const endpoint = `/api/Post/comments/${commentId}/likes`;
      if (isLiked) {
        await apiFetch(endpoint, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await apiFetch(endpoint, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      fetchComments();
    } catch (err) {
      setError(err.message || 'Failed to like/unlike comment');
    }
  };

  const startReply = (commentId) => {
    setReplyingTo(commentId);
    setReplyContent('');
  };

  const cancelReply = () => {
    setReplyingTo(null);
    setReplyContent('');
  };

  const getUserInitials = (userId) => {
    return userId ? userId.substring(0, 2).toUpperCase() : 'US';
  };

  if (loading) return <div className="loading-text">Loading comments...</div>;
  if (error) return <div className="error-text">{error}</div>;

  return (
    <div className="comments-container">
      <form onSubmit={handleAddComment} className="add-comment-form">
        <textarea
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          placeholder="Write a comment..."
          rows="2"
          className="comment-textarea"
        />
        <button type="submit">
          <Icons.Send /> Comment
        </button>
      </form>

      <div className="comments-list">
        {comments.map((comment) => (
          <CommentItem
            key={comment.commentId}
            comment={comment}
            replyingTo={replyingTo}
            replyContent={replyContent}
            startReply={startReply}
            cancelReply={cancelReply}
            handleAddReply={handleAddReply}
            handleLikeComment={handleLikeComment}
            setReplyContent={setReplyContent}
            getUserInitials={getUserInitials}
          />
        ))}
      </div>
    </div>
  );
}

// =============================
// Comment Item Component
// =============================
function CommentItem({
  comment,
  replyingTo,
  replyContent,
  startReply,
  cancelReply,
  handleAddReply,
  handleLikeComment,
  setReplyContent,
  getUserInitials
}) {
  return (
    <div className="comment-item">
      <div className="comment-header">
        <div className="post-user-info">
          <div className="user-avatar" style={{ width: '32px', height: '32px', fontSize: '0.75rem' }}>
            {getUserInitials(comment.createdById)}
          </div>
          <div>
            <strong>User {comment.createdById ? comment.createdById.substring(0, 8) : 'Anonymous'}</strong>
          </div>
        </div>
        <span>{new Date(comment.createdAt).toLocaleString()}</span>
      </div>
      
      <div className="comment-content">
        <p>{comment.content}</p>
      </div>
      
      <div className="comment-actions">
        <button
          onClick={() => handleLikeComment(comment.commentId, comment.userHasLiked)}
          className={comment.userHasLiked ? 'liked' : ''}
        >
          {comment.userHasLiked ? <Icons.HeartFilled /> : <Icons.Heart />}
          ({comment.likesCount || 0})
        </button>
        <button onClick={() => startReply(comment.commentId)}>
          <Icons.Reply /> Reply
        </button>
      </div>

      {replyingTo === comment.commentId && (
        <div className="reply-form">
          <form onSubmit={handleAddReply}>
            <textarea
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              placeholder="Write a reply..."
              rows="2"
              className="reply-textarea"
            />
            <div className="reply-actions">
              <button type="submit">
                <Icons.Send /> Reply
              </button>
              <button type="button" onClick={cancelReply}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {comment.replies && comment.replies.length > 0 && (
        <div className="replies">
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply.commentId}
              comment={reply}
              replyingTo={replyingTo}
              replyContent={replyContent}
              startReply={startReply}
              cancelReply={cancelReply}
              handleAddReply={handleAddReply}
              handleLikeComment={handleLikeComment}
              setReplyContent={setReplyContent}
              getUserInitials={getUserInitials}
            />
          ))}
        </div>
      )}
    </div>
  );
}