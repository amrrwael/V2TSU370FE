import React, { useState } from 'react';
import { apiFetch } from '../../Services/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { Search, X } from 'lucide-react';

export default function EventSearch({ onSearchResults }) {
  const { token } = useAuth();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (searchQuery) => {
    if (!token) {
      setError('Authentication required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Build query parameters
      const params = new URLSearchParams();
      if (searchQuery.trim()) {
        params.append('search', searchQuery.trim());
      }
      params.append('pageNumber', '1');
      params.append('pageSize', '50');

      const url = `/api/Event?${params.toString()}`;
      const response = await apiFetch(url, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (onSearchResults) {
        onSearchResults(response.items || []);
      }
    } catch (err) {
      console.error('Search error:', err);
      setError(err.message || 'Failed to search events');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSearch(query);
  };

  const handleClear = () => {
    setQuery('');
    if (onSearchResults) {
      onSearchResults([]); // Or fetch all events
    }
  };

  return (
    <div className="event-search-container">
      <form onSubmit={handleSubmit} className="search-form">
        <div className="search-input-wrapper">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              // Optional: Implement debounced search as user types
            }}
            placeholder="Search events by title, description, speaker, or tags..."
            className="search-input"
            disabled={loading}
          />
          {query && (
            <button
              type="button"
              onClick={handleClear}
              className="clear-button"
              disabled={loading}
            >
              <X size={16} />
            </button>
          )}
        </div>
        <button 
          type="submit" 
          className="search-button"
          disabled={loading || !query.trim()}
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>
      
      {error && (
        <div className="search-error">
          {error}
        </div>
      )}

      <style jsx>{`
        .event-search-container {
          margin-bottom: 1.5rem;
        }
        
        .search-form {
          display: flex;
          gap: 0.5rem;
          align-items: center;
        }
        
        .search-input-wrapper {
          flex: 1;
          position: relative;
        }
        
        .search-icon {
          position: absolute;
          left: 0.75rem;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-tertiary);
        }
        
        .search-input {
          width: 100%;
          padding: 0.75rem 0.75rem 0.75rem 2.5rem;
          border: 1px solid var(--border-medium);
          border-radius: var(--radius-lg);
          background: var(--surface-01);
          color: var(--text-primary);
          font-size: 0.875rem;
          transition: all var(--transition-fast);
        }
        
        .search-input:focus {
          outline: none;
          border-color: var(--primary-500);
          box-shadow: 0 0 0 3px var(--primary-100);
        }
        
        .search-input:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        
        .clear-button {
          position: absolute;
          right: 0.75rem;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: var(--text-tertiary);
          cursor: pointer;
          padding: 0.25rem;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all var(--transition-fast);
        }
        
        .clear-button:hover {
          background: var(--surface-02);
          color: var(--text-primary);
        }
        
        .clear-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        
        .search-button {
          padding: 0.75rem 1.5rem;
          background: var(--primary-500);
          color: var(--white);
          border: none;
          border-radius: var(--radius-lg);
          font-weight: 600;
          font-size: 0.875rem;
          cursor: pointer;
          transition: all var(--transition-fast);
          white-space: nowrap;
        }
        
        .search-button:hover:not(:disabled) {
          background: var(--primary-600);
          transform: translateY(-1px);
        }
        
        .search-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none !important;
        }
        
        .search-error {
          margin-top: 0.5rem;
          padding: 0.75rem;
          background: var(--error-50);
          color: var(--error-700);
          border: 1px solid var(--error-200);
          border-radius: var(--radius-lg);
          font-size: 0.875rem;
        }
        
        [data-theme="dark"] .search-input:focus {
          box-shadow: 0 0 0 3px rgba(83, 152, 249, 0.1);
        }
        
        [data-theme="dark"] .search-error {
          background: rgba(239, 68, 68, 0.15);
          color: var(--error-400);
          border-color: var(--error-500);
        }
      `}</style>
    </div>
  );
}