/**
 * Client-side export helpers.
 * Heavy lifting (Excel generation) is done server-side via /reports/export.
 * These helpers handle client-side CSV fallback and filename generation.
 */

/**
 * Convert an array of objects to a CSV string and trigger download.
 */
export const downloadCSV = (data, filename = 'goalflow-export.csv') => {
  if (!data?.length) return;

  const headers = Object.keys(data[0]);
  const rows = data.map((row) =>
    headers.map((h) => {
      const val = row[h] ?? '';
      // Wrap in quotes if contains comma or newline
      return String(val).includes(',') || String(val).includes('\n')
        ? `"${String(val).replace(/"/g, '""')}"`
        : String(val);
    }).join(',')
  );

  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, filename);
};

/**
 * Trigger a file download from a Blob.
 */
export const triggerDownload = (blob, filename) => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

/**
 * Format a report row for display or export.
 */
export const formatReportRow = (row) => ({
  Employee: row.employeeName ?? '—',
  Department: row.department ?? '—',
  'Thrust Area': row.thrustArea ?? '—',
  'Goal Title': row.title ?? '—',
  UoM: row.uom ?? '—',
  Target: row.target ?? '—',
  'Q1 Actual': row.q1Actual ?? '—',
  'Q1 Score': row.q1Score != null ? `${row.q1Score}%` : '—',
  'Q2 Actual': row.q2Actual ?? '—',
  'Q2 Score': row.q2Score != null ? `${row.q2Score}%` : '—',
  'Q3 Actual': row.q3Actual ?? '—',
  'Q3 Score': row.q3Score != null ? `${row.q3Score}%` : '—',
  'Q4 Actual': row.q4Actual ?? '—',
  'Q4 Score': row.q4Score != null ? `${row.q4Score}%` : '—',
  'Weightage': row.weightage != null ? `${row.weightage}%` : '—',
  Status: row.status ?? '—',
});
