import React, { useState, useEffect } from 'react';
import { userService } from '../../Services/UserService';
import { useAuth } from '../../context/AuthContext';
import UserRoleManager from './UserRoleManager';
import ChangeUserStatusModal from './ChangeUserStatusModal';
import './UserManagement.css';

export default function UserForm({ user, roles, onSuccess, onCancel }) {
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showStatusModal, setShowStatusModal] = useState(false);
  
  const [formData, setFormData] = useState({
    email: '',
    fullName: '',
    password: '',
    status: 'Active'
  });
  
  const isEditing = !!user;

  useEffect(() => {
    if (isEditing && user) {
      setFormData({
        email: user.email || '',
        fullName: user.fullName || '',
        password: '',
        status: user.status || 'Active'
      });
    }
  }, [user, isEditing]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.email || !formData.fullName) {
      setError('Email and Full Name are required');
      return;
    }
    
    if (!isEditing && !formData.password) {
      setError('Password is required for new users');
      return;
    }
    
    try {
      setLoading(true);
      setError('');
      
      if (isEditing) {
        await userService.updateUser(token, user.id, {
          email: formData.email,
          fullName: formData.fullName,
          status: formData.status
        });
      } else {
        await userService.createUser(token, {
          email: formData.email,
          fullName: formData.fullName,
          password: formData.password,
          status: formData.status
        });
      }
      
      onSuccess();
    } catch (err) {
      setError(err.message || `Failed to ${isEditing ? 'update' : 'create'} user`);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusSuccess = () => {
    onSuccess();
    setShowStatusModal(false);
  };

  const getStatusText = (status) => {
    if (typeof status === 'number') {
      switch (status) {
        case 0: return 'Active';
        case 1: return 'Inactive';
        case 2: return 'Suspended';
        default: return 'Unknown';
      }
    }
    return status;
  };

  return (
    <>
      <div className="user-form-container clean-form">
        <div className="form-header clean-header">
          <div>
            <h2>{isEditing ? 'Edit User' : 'Create New User'}</h2>
            {isEditing && (
              <p className="form-subtitle">Manage user details and permissions</p>
            )}
          </div>
          <button className="btn btn-icon" onClick={onCancel}>
            <span>✕</span>
          </button>
        </div>
        
        {error && <div className="clean-error">{error}</div>}
        
        <form onSubmit={handleSubmit} className="user-form">
          {isEditing && (
            <div className="user-details-section">
              <h3>User Details</h3>
              <div className="details-grid">
                <div className="detail-item">
                  <span className="detail-label">User ID</span>
                  <span className="detail-value">{user.id}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Created</span>
                  <span className="detail-value">{new Date(user.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Coin Balance</span>
                  <span className="detail-value highlight">{user.coinBalance || 0} coins</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Status</span>
                  <div className="status-with-action">
                    <span className={`status-badge clean-status ${getStatusText(user.status).toLowerCase()}`}>
                      {getStatusText(user.status)}
                    </span>
                    <button
                      type="button"
                      className="btn btn-text btn-small"
                      onClick={() => setShowStatusModal(true)}
                    >
                      Change
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <div className="form-section">
            <h3>Basic Information</h3>
            <div className="form-fields">
              <div className="form-field">
                <label htmlFor="email">Email *</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  placeholder="user@example.com"
                />
              </div>
              
              <div className="form-field">
                <label htmlFor="fullName">Full Name *</label>
                <input
                  type="text"
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  placeholder="John Doe"
                />
              </div>
              
              {!isEditing && (
                <div className="form-field">
                  <label htmlFor="password">Password *</label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    minLength="6"
                    required
                    disabled={loading}
                    placeholder="Minimum 6 characters"
                  />
                </div>
              )}
            </div>
          </div>
          
          {isEditing && roles && (
            <div className="form-section">
              <h3>Role Management</h3>
              <UserRoleManager 
                user={user} 
                roles={roles} 
                onRolesChange={onSuccess}
              />
            </div>
          )}
          
          <div className="form-actions clean-actions">
            <button 
              type="button" 
              className="btn btn-secondary" 
              onClick={onCancel}
              disabled={loading}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-small"></span>
                  {isEditing ? 'Saving...' : 'Creating...'}
                </>
              ) : (
                isEditing ? 'Save Changes' : 'Create User'
              )}
            </button>
          </div>
        </form>
      </div>
      
      {showStatusModal && isEditing && (
        <ChangeUserStatusModal
          user={user}
          token={token}
          onClose={() => setShowStatusModal(false)}
          onSuccess={handleStatusSuccess}
        />
      )}
    </>
  );
}