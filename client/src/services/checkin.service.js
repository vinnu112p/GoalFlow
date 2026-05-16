import api from './api';

export const checkinService = {
  logAchievement: (goalId, data) => api.post(`/checkins/${goalId}`, data),
  getTeamCheckIns: (quarter) => api.get(`/checkins/team/${quarter}`),
  addComment: (goalId, data) => api.post(`/checkins/${goalId}/comment`, data),
  getHistory: (goalId) => api.get(`/checkins/history/${goalId}`),
};
