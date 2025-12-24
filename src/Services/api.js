// src/services/api.js
const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://localhost:7239';
import axiosInstance, { axiosRequest } from './axios.js';

class ApiService {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
  }

  async request(path, options = {}) {
    // Use axiosRequest for backward compatibility
    return axiosRequest(path, options);
  }

  withAuth(token) {
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  }
}

class AuthService extends ApiService {
  async login(email, password) {
    return axiosInstance.post('/api/Auth/login', { email, password });
  }

  async register(userData) {
    return axiosInstance.post('/api/Auth/register', userData);
  }

  async logout(token) {
    return axiosInstance.post('/api/Auth/logout', null, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async getProfile(token) {
    return axiosInstance.get('/api/Auth/profile', {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async getExtendedProfile(token) {
    return axiosInstance.get('/api/Auth/profile/extended', {
      headers: { Authorization: `Bearer ${token}` },
    });
  }
}

class EventService extends ApiService {
  async getAllEvents(token, queryString = '') {
    const url = queryString ? `/api/Event?${queryString}` : '/api/Event';
    return axiosInstance.get(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async getEventById(token, eventId) {
    return axiosInstance.get(`/api/Event/${eventId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async createEvent(token, eventData) {
    return axiosInstance.post('/api/Event', eventData, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async getUserEvents(token, userId) {
    return axiosInstance.get(`/api/Event/admin/${userId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async getEventsByStudent(token, studentId) {
    return axiosInstance.get(`/api/Event/student/${studentId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async getEventByShortCode(token, shortCode) {
    return axiosInstance.get(`/api/Event/by-shortcode/${shortCode}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async uploadCoverImage(token, file) {
    const formData = new FormData();
    formData.append('file', file);
    
    return axiosInstance.post('/api/Event/upload-cover', formData, {
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'multipart/form-data'
      },
    });
  }

  async endEvent(token, eventId, endEventData = null) {
    return axiosInstance.post(`/api/Event/${eventId}/end`, endEventData, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async deleteEvent(token, eventId) {
    return axiosInstance.delete(`/api/Event/${eventId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  // NEW: Featured Events Methods
  async getFeaturedEvents(token) {
    return axiosInstance.get('/api/Event/featured', {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async toggleFeatured(token, eventId) {
    return axiosInstance.post(`/api/Event/${eventId}/toggle-featured`, null, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async setFeatured(token, eventId, isFeatured) {
    return axiosInstance.post(`/api/Event/${eventId}/set-featured/${isFeatured}`, null, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }
}

class PostService extends ApiService {
  async getAllPosts(token) {
    return axiosInstance.get('/api/Post', {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async createPost(token, postData) {
    return axiosInstance.post('/api/Post', postData, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async likePost(token, postId) {
    return axiosInstance.post(`/api/Post/${postId}/likes`, null, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async unlikePost(token, postId) {
    return axiosInstance.delete(`/api/Post/${postId}/likes`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async getPostComments(token, postId) {
    return axiosInstance.get(`/api/Post/${postId}/comments`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async addComment(token, postId, commentData) {
    return axiosInstance.post(`/api/Post/${postId}/comments`, commentData, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }
}

class AchievementService extends ApiService {
  async getAllAchievements(token) {
    return axiosInstance.get('/api/Achievement', {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async getAchievementById(token, id) {
    return axiosInstance.get(`/api/Achievement/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async createAchievement(token, achievementData) {
    return axiosInstance.post('/api/Achievement', achievementData, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
    });
  }

  async updateAchievement(token, id, achievementData) {
    return axiosInstance.put(`/api/Achievement/${id}`, achievementData, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
    });
  }

  async deleteAchievement(token, id) {
    return axiosInstance.delete(`/api/Achievement/${id}`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
  }

  async getMyAchievements(token) {
    return axiosInstance.get('/api/Achievement/my-achievements', {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async getMyProgress(token) {
    return axiosInstance.get('/api/Achievement/my-progress', {
      headers: { Authorization: `Bearer ${token}` },
    });
  }
}

class ShopService extends ApiService {
  async getAllItems(token) {
    return axiosInstance.get('/api/shop/items', {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async getItemById(token, id) {
    return axiosInstance.get(`/api/shop/items/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async createItem(token, itemData) {
    return axiosInstance.post('/api/shop/items', itemData, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
    });
  }

  async updateItem(token, id, itemData) {
    return axiosInstance.put(`/api/shop/items/${id}`, itemData, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
    });
  }

  async deleteItem(token, id) {
    return axiosInstance.delete(`/api/shop/items/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async buyItem(token, buyData) {
    return axiosInstance.post('/api/shop/buy', buyData, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async getMyTransactions(token) {
    return axiosInstance.get('/api/shop/my-transactions', {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async reserveItem(token, reserveData) {
    return axiosInstance.post('/api/shop/reserve', reserveData, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async getMyReservations(token) {
    return axiosInstance.get('/api/shop/my-reservations', {
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async cancelReservation(token, reservationId) {
    return axiosInstance.post(`/api/shop/cancel-reservation/${reservationId}`, null, {
      headers: { Authorization: `Bearer ${token}` },
    });
  }
}

// Export service instances
export const apiService = new ApiService(BASE_URL);
export const authService = new AuthService(BASE_URL);
export const eventService = new EventService(BASE_URL);
export const postService = new PostService(BASE_URL);
export const achievementService = new AchievementService(BASE_URL);
export const shopService = new ShopService(BASE_URL);

// Import and export UserService
import { userService } from './UserService';
export { userService };

// Legacy export for backward compatibility
export const apiFetch = (path, options = {}) => {
  const config = {
    url: path,
    method: options.method || 'GET',
    data: options.body,
    headers: options.headers,
  };
  
  return axiosInstance(config);
};