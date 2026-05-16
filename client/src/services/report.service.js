import api from './api';

export const reportService = {
  getAchievementReport: () => api.get('/reports/achievement'),
  getCompletionReport: () => api.get('/reports/completion'),
  getAuditLogs: (params) => api.get('/reports/audit', { params }),
  exportReport: () =>
    api.get('/reports/export', { responseType: 'blob' }).then((res) => {
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'goalflow-report.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    }),
};
