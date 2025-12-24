// src/services/UserService.js
import axiosInstance from './axios.js';

class UserService {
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

  // User management endpoints
  async getUsers(token, params = {}) {
    return axiosInstance.get('/api/User', {
      headers: { Authorization: `Bearer ${token}` },
      params,
    });
  }

  async getUserById(token, id) {
    return axiosInstance.get(`/api/User/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async createUser(token, userData) {
    return axiosInstance.post('/api/User', userData, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async updateUser(token, id, userData) {
    return axiosInstance.put(`/api/User/${id}`, userData, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async deleteUser(token, id) {
    return axiosInstance.delete(`/api/User/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async changeUserStatus(token, id, statusDto) {
    return axiosInstance.patch(`/api/User/${id}/status`, statusDto, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async changeUserRole(token, id, role) {
    return axiosInstance.patch(`/api/User/${id}/role`, role, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }
}

// Export service instance
export const userService = new UserService();