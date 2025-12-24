import React, { useState, useEffect } from 'react';
import { roleService } from '../../Services/RoleService';
import { useAuth } from '../../context/AuthContext';

export default function UserRoleManager({ user, roles, onRolesChange }) {
  const { token } = useAuth();
  const [userRoles, setUserRoles] = useState([]);
  const [availableRoles, setAvailableRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user && roles) {
      loadUserRoles();
      setAvailableRoles(roles.filter(role => 
        !user.roles?.includes(role.name)
      ));
    }
  }, [user, roles]);

  const loadUserRoles = async () => {
    try {
      setLoading(true);
      const userRolesData = await roleService.getUserRoles(token, user.id);
      setUserRoles(userRolesData || []);
    } catch (err) {
      setError(err.message || 'Failed to load user roles');
    } finally {
      setLoading(false);
    }
  };

  const handleAddRole = async (roleId) => {
    try {
      setLoading(true);
      await roleService.assignRoleToUser(token, { userId: user.id, roleId });
      await loadUserRoles();
      setAvailableRoles(availableRoles.filter(role => role.id !== roleId));
      onRolesChange();
    } catch (err) {
      setError(err.message || 'Failed to add role');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveRole = async (roleId) => {
    try {
      setLoading(true);
      await roleService.removeRoleFromUser(token, { userId: user.id, roleId });
      await loadUserRoles();
      const removedRole = roles.find(role => role.id === roleId);
      if (removedRole) {
        setAvailableRoles([...availableRoles, removedRole]);
      }
      onRolesChange();
    } catch (err) {
      setError(err.message || 'Failed to remove role');
    } finally {
      setLoading(false);
    }
  };

  if (loading && userRoles.length === 0) {
    return <div className="loading-text">Loading roles...</div>;
  }

  return (
    <div className="role-manager-clean">
      {error && <div className="clean-error">{error}</div>}
      
      <div className="role-sections-clean">
        <div className="role-section-clean">
          <h4>Current Roles</h4>
          {userRoles.length === 0 ? (
            <div className="empty-state-clean">
              <span>👤</span>
              <p>No roles assigned</p>
            </div>
          ) : (
            <div className="role-list-clean">
              {userRoles.map(role => (
                <div key={role.id} className="role-item-clean">
                  <div className="role-info-clean">
                    <span className="role-name-clean">{role.name}</span>
                  </div>
                  <button
                    className="btn btn-icon btn-small"
                    onClick={() => handleRemoveRole(role.id)}
                    disabled={loading}
                    title="Remove role"
                  >
                    <span className="icon-remove">✕</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {availableRoles.length > 0 && (
          <div className="role-section-clean">
            <h4>Available Roles</h4>
            <div className="role-list-clean">
              {availableRoles.map(role => (
                <div key={role.id} className="role-item-clean available">
                  <div className="role-info-clean">
                    <span className="role-name-clean">{role.name}</span>
                  </div>
                  <button
                    className="btn btn-primary btn-small"
                    onClick={() => handleAddRole(role.id)}
                    disabled={loading}
                    title="Add role"
                  >
                    Add
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}