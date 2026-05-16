const XLSX = require('xlsx');

/**
 * Generate an Excel buffer from achievement report data.
 */
const generateAchievementReport = (data, format = 'xlsx') => {
  const rows = data.map((item) => ({
    Employee: item.employeeName,
    Department: item.department,
    'Thrust Area': item.thrustArea,
    'Goal Title': item.title,
    UoM: item.uom,
    Target: item.target,
    'Q1 Actual': item.q1Actual ?? '',
    'Q1 Score': item.q1Score ?? '',
    'Q2 Actual': item.q2Actual ?? '',
    'Q2 Score': item.q2Score ?? '',
    'Q3 Actual': item.q3Actual ?? '',
    'Q3 Score': item.q3Score ?? '',
    'Q4 Actual': item.q4Actual ?? '',
    'Q4 Score': item.q4Score ?? '',
    Weightage: item.weightage,
    Status: item.status,
  }));

  const ws = XLSX.utils.json_to_sheet(rows);
  
  if (format === 'csv') {
    return Buffer.from(XLSX.utils.sheet_to_csv(ws));
  }
  
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Achievement Report');

  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
};

module.exports = { generateAchievementReport };

