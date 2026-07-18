import api from './api';

export const templateService = {
  getTemplates: (params) => api.get('/templates', { params }),
  createTemplate: (data) => api.post('/templates', data),
  deleteTemplate: (id) => api.delete(`/templates/${id}`),
  applyTemplate: (id) => api.post(`/templates/apply/${id}`),
};
