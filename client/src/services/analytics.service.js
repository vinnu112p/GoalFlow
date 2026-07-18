import api from './api';

export const analyticsService = {
  getCycleHistory: (employeeId) => api.get(`/analytics/cycle-history/${employeeId}`),
  getCheckinActivity: (employeeId) => api.get(`/analytics/checkin-activity/${employeeId}`),
  getAtRiskEmployees: (cycleId) => api.get(`/analytics/at-risk/${cycleId}`),
};
