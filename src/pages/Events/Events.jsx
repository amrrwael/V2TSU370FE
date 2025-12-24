import React, { useState } from 'react';
import { useApi } from '../../hooks/useApi';
import { useAuth } from '../../context/AuthContext';
import { eventService } from '../../Services/api';
import { EventList } from '../../components/events/EventList';
import  FeaturedEventsSlider  from './FeaturedEventsSlider';
import { EventFilters } from './EventFilters';
import { Pagination } from '../../components/common/Pagination';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ErrorDisplay } from '../../components/common/ErrorDisplay';

export default function Events() {
  const { token } = useAuth();
  const [filters, setFilters] = useState({
    search: '',
    type: '',
    enableVolunteering: false,
    enableAttendeeRequests: false,
    dateFrom: '',
    dateTo: '',
  });

  const [pagination, setPagination] = useState({
    pageNumber: 1,
    pageSize: 10,
    totalCount: 0,
    totalPages: 0
  });

  const buildQueryParams = () => {
    const params = new URLSearchParams();

    if (filters.search) params.append('search', filters.search);
    if (filters.type) params.append('type', filters.type);
    if (filters.enableVolunteering) params.append('enableVolunteering', 'true');
    if (filters.enableAttendeeRequests) params.append('enableAttendeeRequests', 'true');
    if (filters.dateFrom) params.append('startDateFrom', new Date(filters.dateFrom).toISOString());
    if (filters.dateTo) params.append('startDateTo', new Date(filters.dateTo).toISOString());

    params.append('pageNumber', pagination.pageNumber.toString());
    params.append('pageSize', pagination.pageSize.toString());
    params.append('sortBy', 'StartDate');
    params.append('sortDescending', 'false');

    return params.toString();
  };

  const { data: events, loading, error, refetch } = useApi(
    async () => {
      if (!token) return [];

      const queryString = buildQueryParams();
      const pagedResult = await eventService.getAllEvents(token, queryString);
      
      console.log('PagedResult received:', pagedResult);
      console.log('Has items?', pagedResult?.items);
      console.log('Total count:', pagedResult?.totalCount);
      
      // pagedResult IS the PagedResult object, not an Axios response
      if (pagedResult && typeof pagedResult === 'object') {
        setPagination(prev => ({
          ...prev,
          totalCount: pagedResult.totalCount || 0,
          totalPages: pagedResult.totalPages || 0,
          pageNumber: pagedResult.pageNumber || 1,
          pageSize: pagedResult.pageSize || 10
        }));

        return pagedResult.items || [];
      } else {
        console.warn('Invalid pagedResult received:', pagedResult);
        setPagination(prev => ({
          ...prev,
          totalCount: 0,
          totalPages: 0
        }));
        return [];
      }
    },
    [token, filters, pagination.pageNumber, pagination.pageSize]
  );

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setPagination(prev => ({ ...prev, pageNumber: 1 }));
  };

  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, pageNumber: newPage }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePageSizeChange = (newSize) => {
    setPagination(prev => ({ ...prev, pageSize: newSize, pageNumber: 1 }));
  };

  const activeFiltersCount = Object.values(filters).filter(v =>
    v !== '' && v !== false && v !== null && v !== undefined
  ).length;

  return (
    <div className="events-page">
        <FeaturedEventsSlider />
      <div className="events-header">
        <h2>Events</h2>
        {activeFiltersCount > 0 && (
          <div className="active-filters-badge">
            {activeFiltersCount} filter{activeFiltersCount !== 1 ? 's' : ''} active
          </div>
        )}
      </div>

      <EventFilters 
        onFilterChange={handleFilterChange}
        initialFilters={filters}
      />

      {loading && <LoadingSpinner text="Loading events..." />}
      {error && <ErrorDisplay error={error} onRetry={refetch} />}

      {!loading && !error && (
        <>
          <EventList events={events || []} />

          {pagination.totalCount > 0 && (
            <Pagination
              currentPage={pagination.pageNumber}
              totalPages={pagination.totalPages}
              pageSize={pagination.pageSize}
              totalItems={pagination.totalCount}
              onPageChange={handlePageChange}
              onPageSizeChange={handlePageSizeChange}
            />
          )}

          {(!events || events.length === 0) &&
            pagination.totalCount === 0 &&
            !loading && (
              <div className="no-events">
                <h3>No events found</h3>
                <p>Try adjusting your filters or check back later for upcoming events.</p>
              </div>
            )}
        </>
      )}
    </div>
  );
}