import api from './api';

export const adminService = {
  // Cycles
  getCycles: () => api.get('/admin/cycles'),
  createCycle: (data) => api.post('/admin/cycles', data),
  updateCycle: (id, data) => api.put(`/admin/cycles/${id}`, data),

  // Users
  getUsers: () => api.get('/admin/users'),
  createUser: (data) => api.post('/admin/users', data),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),

  // Shared goals
  pushSharedGoal: (data) => api.post('/admin/shared-goals', data),

  // Escalations
  getEscalations: () => api.get('/admin/escalations'),

  // All users (for dropdowns)
  getAllUsers: () => api.get('/users'),
};
