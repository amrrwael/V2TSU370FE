// src/components/events/EventList.jsx
import React from 'react';
import { EventCard } from './EventCard';
import { LoadingSpinner } from '../common/LoadingSpinner';
import { ErrorDisplay } from '../common/ErrorDisplay';

export const EventList = ({ events, loading, error, onRetry }) => {
  if (loading) return <LoadingSpinner text="Loading events..." />;
  if (error) return <ErrorDisplay error={error} onRetry={onRetry} />;
  if (!events?.length) return (
    <div className="no-events">
      <h3>No events found</h3>
      <p>Check back later for upcoming events.</p>
    </div>
  );

  return (
    <div className="events-grid">
      {events.map((event) => (
        <EventCard key={event.eventId || event.id} event={event} />
      ))}
    </div>
  );
};