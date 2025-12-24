import React from 'react';

export const ErrorDisplay = ({ error, onRetry }) => {
  return (
    <div className="error-container">
      <div className="error-content">
        <h3>Something went wrong</h3>
        <p>{error}</p>
        {onRetry && (
          <button onClick={onRetry} className="button primary">
            Try Again
          </button>
        )}
      </div>
    </div>
  );
};
