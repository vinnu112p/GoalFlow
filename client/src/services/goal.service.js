import api from './api';

export const goalService = {
  getMyGoals: () => api.get('/goals/my'),
  createGoal: (data) => api.post('/goals', data),
  updateGoal: (id, data) => api.put(`/goals/${id}`, data),
  deleteGoal: (id) => api.delete(`/goals/${id}`),
  submitSheet: () => api.post('/goals/submit'),
  cloneFromLastCycle: async () => {
    const res = await api.post('/goals/clone-from-last-cycle');
    return res.data.data;
  },
  suggestGoals: (data) => api.post('/goals/suggest', data),

  // Manager
  getTeamGoals: () => api.get('/goals/team'),
  getPendingSheets: async () => {
    const res = await api.get('/goals/team');
    return res.data.data.filter((item) => item.sheet?.sheetStatus === 'submitted');
  },
  approveSheet: (employeeId) => api.put(`/goals/${employeeId}/approve`),
  returnSheet: (employeeId, comment) => api.put(`/goals/${employeeId}/return`, { comment }),
  inlineEditGoal: (goalId, data) => api.put(`/goals/${goalId}/inline-edit`, data),
  bulkAction: (employeeIds, action, comment) => api.post('/goals/bulk-action', { employeeIds, action, comment }),

  // Admin
  unlockGoal: (goalId, reason) => api.put(`/goals/${goalId}/unlock`, { reason }),
  getHistory: (goalId) => api.get(`/goals/${goalId}/history`).then(res => res.data.data),
  getComments: (goalId) => api.get(`/goals/${goalId}/comments`).then((res) => res.data.data),
  addComment: (goalId, message) => api.post(`/goals/${goalId}/comments`, { message }).then((res) => res.data.data),
};
