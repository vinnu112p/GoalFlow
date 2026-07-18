import api from './api';

export const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  getMe: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
  completeOnboarding: () => api.patch('/users/onboarding-complete'),
  updateProfile: (data) => api.patch('/users/profile', data),
};
