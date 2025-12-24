import React, { useState, useEffect } from 'react';
import { roleService } from '../../Services/RoleService';
import { userService } from '../../Services/UserService';
import { useAuth } from '../../context/AuthContext';
import UserTable from './UserTable';
import UserForm from './UserForm';
import './UserManagement.css';

export default function UserManagementDashboard() {
  const { token } = useAuth();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(''); 
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalUsers, setTotalUsers] = useState(0);
  
  // Search and filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  
  // Form state
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  
  // Load roles on component mount
  useEffect(() => {
    loadRoles();
  }, []);
  
  // Load users when filters or pagination changes
  useEffect(() => {
    loadUsers();
  }, [currentPage, pageSize, searchTerm, selectedRole, selectedStatus]);
  
  const loadRoles = async () => {
    try {
      const data = await roleService.getAllRoles(token);
      setRoles(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Failed to load roles');
    }
  };
  
  const loadUsers = async () => {
  try {
    setLoading(true);
    const params = {
      pageNumber: currentPage,
      pageSize: pageSize,
      searchTerm: searchTerm || undefined,
      role: selectedRole || undefined,
      status: selectedStatus || undefined
    };

    const data = await userService.getUsers(token, params);
    console.log('Loaded users:', data.items); // <-- log API response here
    setUsers(Array.isArray(data.items) ? data.items : []);
    setTotalUsers(data.totalCount || 0);
  } catch (err) {
    setError(err.message || 'Failed to load users');
  } finally {
    setLoading(false);
  }
};

  
  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1); // Reset to first page when searching
  };
  
  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedRole('');
    setSelectedStatus('');
    setCurrentPage(1);
  };
  
  const handleCreateUser = () => {
    setEditingUser(null);
    setShowForm(true);
  };
  
  const handleEditUser = (user) => {
    setEditingUser(user);
    setShowForm(true);
  };
  
  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    
    try {
      setLoading(true);
      await userService.deleteUser(token, userId);
      setSuccess('User deleted successfully!');
      loadUsers(); // Refresh the user list
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to delete user');
    } finally {
      setLoading(false);
    }
  };
  
  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingUser(null);
    setSuccess(editingUser ? 'User updated successfully!' : 'User created successfully!');
    loadUsers(); // Refresh the user list
    setTimeout(() => setSuccess(''), 3000);
  };
  
  const totalPages = Math.ceil(totalUsers / pageSize);
  
  if (showForm) {
    return (
      <UserForm 
        user={editingUser}
        roles={roles}
        onSuccess={handleFormSuccess}
        onCancel={() => {
          setShowForm(false);
          setEditingUser(null);
        }}
      />
    );
  }
  
  return (
    <div className="user-management-dashboard">
      <div className="dashboard-header">
        <button className="btn btn-primary" onClick={handleCreateUser}>
          Create User
        </button>
      </div>
      
      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}
      
      <div className="dashboard-filters">
        <form onSubmit={handleSearch} className="filter-form">
          <div className="filter-row">
            <div className="form-group">
              <label htmlFor="searchTerm">Search:</label>
              <input
                type="text"
                id="searchTerm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Email or ID"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="roleFilter">Role:</label>
              <select
                id="roleFilter"
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
              >
                <option value="">All Roles</option>
                {roles.map(role => (
                  <option key={role.id} value={role.name}>
                    {role.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="statusFilter">Status:</label>
              <select
                id="statusFilter"
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
              >
                <option value="">All Statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>
            
            <div className="filter-actions">
              <button type="submit" className="btn btn-secondary">
                Search
              </button>
              <button type="button" className="btn btn-outline" onClick={handleResetFilters}>
                Reset
              </button>
            </div>
          </div>
        </form>
      </div>
      
      <UserTable
        users={users}
        loading={loading}
        onEdit={handleEditUser}
        onDelete={handleDeleteUser}
        roles={roles}
        onRoleChange={loadUsers} // Refresh after role change
      />
      
      {/* Pagination */}
      {totalUsers > 0 && (
        <div className="pagination">
          <div className="pagination-info">
            Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, totalUsers)} of {totalUsers} users
          </div>
          <div className="pagination-controls">
            <button
              className="btn btn-outline"
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
            >
              Previous
            </button>
            
            <span className="pagination-pages">
              Page {currentPage} of {totalPages}
            </span>
            
            <button
              className="btn btn-outline"
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}