// src/services/RoleService.js
import axiosInstance from './axios.js';

class RoleService {
  async request(path, options = {}) {
    const config = {
      url: path,
      method: options.method || 'GET',
      data: options.body,
      headers: options.headers,
    };

    return axiosInstance(config);
  }

  withAuth(token) {
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  }

  // Role management endpoints
  async getAllRoles(token) {
    return axiosInstance.get('/api/Role', {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async getRoleById(token, id) {
    return axiosInstance.get(`/api/Role/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async createRole(token, roleData) {
    return axiosInstance.post('/api/Role', roleData, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async updateRole(token, id, roleData) {
    return axiosInstance.put(`/api/Role/${id}`, roleData, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async deleteRole(token, id) {
    return axiosInstance.delete(`/api/Role/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  // User role management
  async assignRoleToUser(token, assignData) {
    return axiosInstance.post('/api/Role/assign', assignData, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async removeRoleFromUser(token, removeData) {
    return axiosInstance.post('/api/Role/remove', removeData, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async getUserRoles(token, userId) {
    return axiosInstance.get(`/api/Role/user/${userId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async userHasRole(token, userId, roleName) {
    const response = await axiosInstance.get(`/api/Role/user/${userId}/has-role/${roleName}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return response.hasRole;
  }
}

// Export service instance
export const roleService = new RoleService();