import api from './api';

export const goalService = {
  getMyGoals: () => api.get('/goals/my'),
  createGoal: (data) => api.post('/goals', data),
  updateGoal: (id, data) => api.put(`/goals/${id}`, data),
  deleteGoal: (id) => api.delete(`/goals/${id}`),
  submitSheet: () => api.post('/goals/submit'),
  suggestGoals: (data) => api.post('/goals/suggest', data),

  // Manager
  getTeamGoals: () => api.get('/goals/team'),
  approveSheet: (employeeId) => api.put(`/goals/${employeeId}/approve`),
  returnSheet: (employeeId, comment) => api.put(`/goals/${employeeId}/return`, { comment }),
  inlineEditGoal: (goalId, data) => api.put(`/goals/${goalId}/inline-edit`, data),

  // Admin
  unlockGoal: (goalId, reason) => api.put(`/goals/${goalId}/unlock`, { reason }),
};
