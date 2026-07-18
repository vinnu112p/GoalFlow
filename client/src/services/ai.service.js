import api from './api';

export const aiService = {
  scoreGoal: (data) => api.post('/ai/score', data),
  getTeamSummary: (cycleId) => api.get(`/ai/team-summary/${cycleId}`),
  getBlockerResolution: (data) => api.post('/ai/blocker-resolution', data),
};
