import React, { useState, useEffect } from 'react';
import { userService } from '../../Services/UserService';

export default function ChangeUserStatusModal({ user, token, onClose, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [statusData, setStatusData] = useState({
    status: user?.status || 'Active',
    suspensionDurationHours: null
  });

  useEffect(() => {
  if (user) {
    setStatusData({
      status: typeof user?.status === 'number'
        ? ['Active', 'Inactive', 'Suspended'][user.status]
        : user?.status || 'Active',
      suspensionDurationHours: null
    });
  }
}, [user]);


  const handleChange = (e) => {
    const { name, value } = e.target;
    setStatusData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (statusData.status === 'Suspended' && !statusData.suspensionDurationHours) {
      setError('Suspension duration in hours is required when suspending a user');
      return;
    }
    
    try {
      setLoading(true);
      setError('');
      
      // Prepare the DTO
      const statusEnumMap = {
  Active: 0,
  Inactive: 1,
  Suspended: 2
};

const statusDto = {
  status: statusEnumMap[statusData.status],
  suspensionDurationHours:
    statusData.status === "Suspended"
      ? parseInt(statusData.suspensionDurationHours)
      : null
};

      
      await userService.changeUserStatus(token, user.id, statusDto);
      onSuccess();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to change user status');
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Change User Status</h2>
          <button className="btn btn-close" onClick={onClose}>×</button>
        </div>
        
        {error && <div className="error-message">{error}</div>}
        
        <form onSubmit={handleSubmit} className="status-form">
          <div className="form-group">
            <label htmlFor="status">Status</label>
            <select
              id="status"
              name="status"
              value={statusData.status}
              onChange={handleChange}
              disabled={loading}
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>
          
          {statusData.status === 'Suspended' && (
            <div className="form-group">
              <label htmlFor="suspensionDurationHours">Suspension Duration (Hours) *</label>
              <input
                type="number"
                id="suspensionDurationHours"
                name="suspensionDurationHours"
                value={statusData.suspensionDurationHours || ''}
                onChange={handleChange}
                min="1"
                required
                disabled={loading}
              />
              <small className="form-text">Enter the number of hours for suspension</small>
            </div>
          )}
          
          <div className="form-actions">
            <button 
              type="button" 
              className="btn btn-outline" 
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Updating...' : 'Change Status'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}