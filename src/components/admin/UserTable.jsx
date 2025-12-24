import React, { useState } from 'react';
import { roleService } from '../../Services/RoleService';
import { useAuth } from '../../context/AuthContext';

export default function UserTable({ users, loading, onEdit, onDelete, roles, onRoleChange }) {
  const { token } = useAuth();
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [roleLoading, setRoleLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedUsers = React.useMemo(() => {
    if (!sortConfig.key) return users;
    
    return [...users].sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }, [users, sortConfig]);

  const getSortIcon = (columnName) => {
    if (sortConfig.key === columnName) {
      return sortConfig.direction === 'asc' ? ' ↑' : ' ↓';
    }
    return '';
  };

  const getRoleDisplayText = (userRoles) => {
    if (!userRoles || userRoles.length === 0) return 'None';
    
    // If user only has Student role, display "Student"
    const hasOnlyStudent = userRoles.length === 1 && userRoles.includes('Student');
    if (hasOnlyStudent) {
      return 'Student';
    }
    
    // If user has any role other than Student, display "Admin"
    const hasNonStudentRole = userRoles.some(role => role !== 'Student');
    return hasNonStudentRole ? 'Admin' : 'Student';
  };

  const getStatusText = (status) => {
    switch (status) {
      case 0:
        return 'Active';
      case 1:
        return 'Inactive';
      case 2:
        return 'Suspended';
      default:
        return 'Unknown';
    }
  };

  if (loading) return <div className="loading">Loading users...</div>;
  
  return (
    <div className="user-table-container">
      {error && <div className="error-message">{error}</div>}
      
      <table className="user-table">
        <thead>
          <tr>
            <th onClick={() => handleSort('email')} className="sortable">
              Email {getSortIcon('email')}
            </th>
            <th onClick={() => handleSort('fullName')} className="sortable">
              Full Name {getSortIcon('fullName')}
            </th>
            <th>Role</th>
            <th onClick={() => handleSort('status')} className="sortable">
              Status {getSortIcon('status')}
            </th>
            <th onClick={() => handleSort('createdAt')} className="sortable">
              Created {getSortIcon('createdAt')}
            </th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {sortedUsers.length === 0 ? (
            <tr>
              <td colSpan="6" className="no-data">
                No users found
              </td>
            </tr>
          ) : (
            sortedUsers.map(user => (
              <tr key={user.id}>
                <td>{user.email}</td>
                <td>{user.fullName}</td>
                <td>
                    <div className="role-display">
                      <span>{getRoleDisplayText(user.roles)}</span>
                    </div>
                </td>
                <td>
                  <span className={`status-badge status-${getStatusText(user.status).toLowerCase()}`}>
                    {getStatusText(user.status) || 'Unknown'}
                  </span>
                </td>
                <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                <td>
                  <div className="action-buttons">
    <button
      className="btn btn-small btn-secondary"
      onClick={() => onEdit(user)}
    >
      Edit
    </button>
    <button
      className="btn btn-small btn-danger"
      onClick={() => onDelete(user.id)}
    >
      Delete
    </button>
  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}