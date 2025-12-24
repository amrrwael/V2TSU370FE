// src/components/events/EventFilters.jsx
import React, { useState } from 'react';
import { eventTypeOptions } from '../../utils/eventTypeUtils';
import { Search, Filter, Calendar, X } from 'lucide-react';

export const EventFilters = ({ onFilterChange, initialFilters = {} }) => {
  const [filters, setFilters] = useState({
    search: '',
    type: '',
    enableVolunteering: false,
    enableAttendeeRequests: false,
    dateFrom: '',
    dateTo: '',
    ...initialFilters
  });

  const [isExpanded, setIsExpanded] = useState(false);

  const handleChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleReset = () => {
    const resetFilters = {
      search: '',
      type: '',
      enableVolunteering: false,
      enableAttendeeRequests: false,
      dateFrom: '',
      dateTo: '',
    };
    setFilters(resetFilters);
    onFilterChange(resetFilters);
  };

  return (
    <div className="event-filters-container">
      {/* Main Search Bar */}
      <div className="search-bar">
        <Search className="search-icon" />
        <input
          type="text"
          placeholder="Search events by title, description, speaker, or tags..."
          value={filters.search}
          onChange={(e) => handleChange('search', e.target.value)}
          className="search-input"
        />
        <button 
          className="filter-toggle-button"
          onClick={() => setIsExpanded(!isExpanded)}
          aria-label={isExpanded ? "Hide filters" : "Show filters"}
        >
          <Filter />
          <span>Filters</span>
          {isExpanded && <X className="close-icon" />}
        </button>
      </div>

      {/* Advanced Filters Panel */}
      {isExpanded && (
        <div className="advanced-filters fade-in">
          <div className="filters-grid">
            {/* Event Type Filter */}
            <div className="filter-group">
              <label className="filter-label">Event Type</label>
              <select
                value={filters.type}
                onChange={(e) => handleChange('type', e.target.value)}
                className="filter-select"
              >
                <option value="">All Types</option>
                {eventTypeOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Date Range */}
            <div className="filter-group date-range">
              <label className="filter-label">
                <Calendar className="icon-small" />
                Date Range
              </label>
              <div className="date-inputs">
                <input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) => handleChange('dateFrom', e.target.value)}
                  className="date-input"
                  placeholder="From"
                />
                <span className="date-separator">to</span>
                <input
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) => handleChange('dateTo', e.target.value)}
                  className="date-input"
                  placeholder="To"
                />
              </div>
            </div>

            {/* Feature Toggles */}
            <div className="filter-group feature-toggles">
              <label className="filter-label">Features</label>
              <div className="toggle-group">
                <label className="toggle-label">
                  <input
                    type="checkbox"
                    checked={filters.enableVolunteering}
                    onChange={(e) => handleChange('enableVolunteering', e.target.checked)}
                    className="toggle-checkbox"
                  />
                  <span className="toggle-text">Volunteering</span>
                </label>
                <label className="toggle-label">
                  <input
                    type="checkbox"
                    checked={filters.enableAttendeeRequests}
                    onChange={(e) => handleChange('enableAttendeeRequests', e.target.checked)}
                    className="toggle-checkbox"
                  />
                  <span className="toggle-text">Attendee Requests</span>
                </label>
              </div>
            </div>
          </div>

          {/* Filter Actions */}
          <div className="filter-actions">
            <button onClick={handleReset} className="reset-button">
              <X className="icon-small" />
              Clear All Filters
            </button>
            <button 
              onClick={() => setIsExpanded(false)}
              className="apply-button"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
};