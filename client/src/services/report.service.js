import api from './api';

export const reportService = {
  getAchievementReport: () => api.get('/reports/achievement'),
  getCompletionReport: () => api.get('/reports/completion'),
  getAuditLogs: (params) => api.get('/reports/audit', { params }),
  exportReport: (format = 'xlsx') =>
    api.get(`/reports/export?format=${format}`, { responseType: 'blob' }).then((res) => {
      const type = format === 'csv' 
        ? 'text/csv' 
        : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      const url = window.URL.createObjectURL(new Blob([res.data], { type }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `goalflow-report.${format}`);
      document.body.appendChild(link);
      link.click();
      
      setTimeout(() => {
        link.remove();
        window.URL.revokeObjectURL(url);
      }, 1000);
    }),
};
