import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApi } from '../../hooks/useApi';
import { eventService } from '../../Services/api';
import { useAuth } from '../../context/AuthContext';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import '../../styles/events.css';

export default function FeaturedEventsSlider() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const sliderRef = useRef(null);
  const navigate = useNavigate();
  const { token } = useAuth();

  const { data: featuredEvents = [], loading, error, refetch } = useApi(
    async () => {
      if (!token) return [];
      try {
        const events = await eventService.getFeaturedEvents(token);
        
        // Debug: Log the events and their coverImageUrl
        console.log('Featured events data:', events);
        if (events && events.length > 0) {
          events.forEach((event, index) => {
            console.log(`Event ${index}:`, {
              title: event.title,
              coverImageUrl: event.coverImageUrl,
              hasCoverImage: !!event.coverImageUrl
            });
          });
        }
        
        return events || [];
      } catch (err) {
        console.error('Error fetching featured events:', err);
        return [];
      }
    },
    [token]
  );

  // Auto-slide functionality
  useEffect(() => {
    if (!featuredEvents || featuredEvents.length <= 1 || isPaused) return;

    const interval = setInterval(() => {
      nextSlide();
    }, 2750);

    return () => clearInterval(interval);
  }, [currentIndex, isPaused, featuredEvents]);

  const nextSlide = () => {
    if (!featuredEvents || featuredEvents.length === 0) return;
    
    setCurrentIndex((prevIndex) =>
      prevIndex === featuredEvents.length - 1 ? 0 : prevIndex + 1
    );
  };

  const prevSlide = () => {
    if (!featuredEvents || featuredEvents.length === 0) return;
    
    setCurrentIndex((prevIndex) =>
      prevIndex === 0 ? featuredEvents.length - 1 : prevIndex - 1
    );
  };

  const goToSlide = (index) => {
    if (!featuredEvents || featuredEvents.length === 0) return;
    setCurrentIndex(index);
  };

  const handleEventClick = (eventId) => {
    navigate(`/events/${eventId}`);
  };

  // Helper function to get the full image URL
  const getFullImageUrl = (imageUrl) => {
    if (!imageUrl) return null;
    
    // If the URL already starts with http:// or https://, return as-is
    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
      return imageUrl;
    }
    
    // If it's a relative URL (starts with /), add the base URL
    if (imageUrl.startsWith('/')) {
      const baseUrl = import.meta.env.VITE_API_BASE_URL || '';
      return `${baseUrl}${imageUrl}`;
    }
    
    // If it's just a filename or relative path, construct the full URL
    const baseUrl = import.meta.env.VITE_API_BASE_URL || '';
    return `${baseUrl}/uploads/${imageUrl}`;
  };

  if (loading) {
    return (
      <div className="featured-slider loading">
        <div className="slider-loading">Loading featured events...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="featured-slider error">
        <div className="slider-error">
          Error loading featured events. <button onClick={refetch}>Retry</button>
        </div>
      </div>
    );
  }

  if (!featuredEvents || featuredEvents.length === 0) {
    console.log('No featured events found');
    return null;
  }

  const currentEvent = featuredEvents[currentIndex];
  
  // Debug: Log the current event
  console.log('Current event:', {
    title: currentEvent?.title,
    coverImageUrl: currentEvent?.coverImageUrl,
    fullUrl: getFullImageUrl(currentEvent?.coverImageUrl)
  });

  const formattedDate = currentEvent?.startDate
    ? new Date(currentEvent.startDate).toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '';

  const fullImageUrl = getFullImageUrl(currentEvent?.coverImageUrl);
  const hasValidImage = fullImageUrl && (fullImageUrl.startsWith('http://') || fullImageUrl.startsWith('https://'));

  return (
    <div 
      className="featured-slider"
      ref={sliderRef}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="slider-container">
        {/* Background Image */}
        <div 
          className="slider-background"
          style={{
            backgroundImage: hasValidImage 
              ? `url(${fullImageUrl})`
              : 'linear-gradient(135deg, var(--primary-500), var(--primary-700))',
          }}
        >
          <div className="slider-overlay"></div>
        </div>

        {/* Content */}
        <div className="slider-content">
          <div className="slider-event-info">
            <div className="slider-event-title">
              <h1>{currentEvent?.title || 'Featured Event'}</h1>
            </div>
            
            <div className="slider-event-date">
              <Calendar className="date-icon" size={20} />
              <span>{formattedDate}</span>
            </div>

            <button 
              className="slider-event-button"
              onClick={() => handleEventClick(currentEvent.eventId)}
            >
              View Event Details
            </button>
          </div>

          {/* Navigation Arrows */}
          <button 
            className="slider-arrow slider-arrow-left"
            onClick={prevSlide}
            aria-label="Previous slide"
          >
            <ChevronLeft size={24} />
          </button>
          
          <button 
            className="slider-arrow slider-arrow-right"
            onClick={nextSlide}
            aria-label="Next slide"
          >
            <ChevronRight size={24} />
          </button>

          {/* Dots Indicator */}
          <div className="slider-dots">
            {featuredEvents.map((_, index) => (
              <button
                key={index}
                className={`slider-dot ${index === currentIndex ? 'active' : ''}`}
                onClick={() => goToSlide(index)}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}