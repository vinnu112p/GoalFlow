/**
 * Compute progress score on the frontend (mirrors backend logic).
 */
export const computeScore = ({ uom, target, actual, targetDate, actualDate }) => {
  switch (uom) {
    case 'numeric_min':
      if (!target || target === 0) return 0;
      return Math.min(Math.round((actual / target) * 100), 100);

    case 'numeric_max':
      if (!actual || actual === 0) return 100;
      return Math.min(Math.round((target / actual) * 100), 100);

    case 'timeline': {
      if (!actualDate) return 0;
      const t = new Date(targetDate);
      const a = new Date(actualDate);
      if (a <= t) return 100;
      const daysLate = Math.floor((a - t) / (1000 * 60 * 60 * 24));
      return Math.max(0, 100 - daysLate * 5);
    }

    case 'zero':
      return actual === 0 ? 100 : 0;

    default:
      return 0;
  }
};

export const getScoreColor = (score) => {
  if (score >= 80) return 'text-success';
  if (score >= 50) return 'text-warning';
  return 'text-danger';
};

export const getScoreBg = (score) => {
  if (score >= 80) return 'bg-green-100 text-green-700';
  if (score >= 50) return 'bg-amber-100 text-amber-700';
  return 'bg-red-100 text-red-700';
};

export const getHealthLabel = (score) => {
  if (score >= 80) return { label: 'Healthy', color: 'bg-green-100 text-green-700' };
  if (score >= 50) return { label: 'At Risk', color: 'bg-amber-100 text-amber-700' };
  return { label: 'Critical', color: 'bg-red-100 text-red-700' };
};
