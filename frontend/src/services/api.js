import axios from 'axios';

// Create axios instance
const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  // Register user
  register: (userData) => api.post('/auth/register', userData),
  
  // Login user
  login: (credentials) => api.post('/auth/login', credentials),
  
  // Get current user
  getCurrentUser: () => api.get('/auth/me'),
  
  // Update profile
  updateProfile: (profileData) => api.put('/auth/profile', profileData),
  
  // Change password
  changePassword: (passwordData) => api.put('/auth/change-password', passwordData),
  
  // Logout
  logout: () => api.post('/auth/logout'),
};

// Tasks API
export const tasksAPI = {
  // Get all tasks
  getTasks: (params = {}) => api.get('/tasks', { params }),
  
  // Get single task
  getTask: (id) => api.get(`/tasks/${id}`),
  
  // Create task
  createTask: (taskData) => api.post('/tasks', taskData),
  
  // Update task
  updateTask: (id, taskData) => api.put(`/tasks/${id}`, taskData),
  
  // Delete task
  deleteTask: (id) => api.delete(`/tasks/${id}`),
  
  // Toggle task completion
  toggleTask: (id) => api.patch(`/tasks/${id}/toggle`),
  
  // Add note to task
  addNote: (id, noteData) => api.post(`/tasks/${id}/notes`, noteData),
  
  // Get overdue tasks
  getOverdueTasks: () => api.get('/tasks/overdue'),
  
  // Get today's tasks
  getTodayTasks: () => api.get('/tasks/today'),
  
  // Get tasks by category
  getTasksByCategory: (category) => api.get(`/tasks/category/${category}`),
  
  // Get task statistics
  getTaskStats: () => api.get('/tasks/stats'),
};

// Links API
export const linksAPI = {
  // Get all links
  getLinks: (params = {}) => api.get('/links', { params }),
  
  // Get single link
  getLink: (id) => api.get(`/links/${id}`),
  
  // Create link
  createLink: (linkData) => api.post('/links', linkData),
  
  // Update link
  updateLink: (id, linkData) => api.put(`/links/${id}`, linkData),
  
  // Delete link
  deleteLink: (id) => api.delete(`/links/${id}`),
  
  // Toggle favorite status
  toggleFavorite: (id) => api.patch(`/links/${id}/favorite`),
  
  // Increment visit count
  incrementVisit: (id) => api.patch(`/links/${id}/visit`),
  
  // Add note to link
  addNote: (id, noteData) => api.post(`/links/${id}/notes`, noteData),
  
  // Get favorite links
  getFavoriteLinks: () => api.get('/links/favorites'),
  
  // Get links by category
  getLinksByCategory: (category) => api.get(`/links/category/${category}`),
  
  // Get most visited links
  getMostVisitedLinks: (limit = 10) => api.get('/links/most-visited', { params: { limit } }),
  
  // Search links
  searchLinks: (query) => api.get('/links/search', { params: { q: query } }),
  
  // Get link statistics
  getLinkStats: () => api.get('/links/stats'),
};

// Users API
export const usersAPI = {
  // Get user profile
  getProfile: () => api.get('/users/profile'),
  
  // Update user profile
  updateProfile: (profileData) => api.put('/users/profile', profileData),
  
  // Get dashboard data
  getDashboard: () => api.get('/users/dashboard'),
  
  // Get user activity
  getActivity: (limit = 20) => api.get('/users/activity', { params: { limit } }),
  
  // Delete user account
  deleteAccount: (password) => api.delete('/users/account', { data: { password } }),
  
  // Export user data
  exportData: () => api.get('/users/export'),
};

// Rooms API
export const roomsAPI = {
  getRooms: (params = {}) => api.get('/rooms', { params }),
  getRoom: (id) => api.get(`/rooms/${id}`),
  createRoom: (roomData) => api.post('/rooms', roomData),
  updateRoom: (id, roomData) => api.put(`/rooms/${id}`, roomData),
  deleteRoom: (id) => api.delete(`/rooms/${id}`),
  joinRoom: (inviteCode) => api.post(`/rooms/join/${inviteCode}`),
  leaveRoom: (id) => api.post(`/rooms/${id}/leave`),
  getRoomInvite: (id) => api.get(`/rooms/${id}/invite`),
  regenerateInvite: (id) => api.post(`/rooms/${id}/regenerate-invite`),
  removeMember: (roomId, userId) => api.post(`/rooms/${roomId}/members/${userId}/remove`),
  promoteMember: (roomId, userId) => api.post(`/rooms/${roomId}/members/${userId}/promote`),
  getPublicRooms: (limit = 20, skip = 0) => api.get('/rooms', { params: { type: 'public', limit, skip } }),
  getUserRooms: (limit = 20, skip = 0) => api.get('/rooms', { params: { type: 'my', limit, skip } }),
};

// Health check
export const healthAPI = {
  check: () => api.get('/health'),
};

export default api;
