const { MAX_GOALS, MIN_WEIGHTAGE, TOTAL_WEIGHTAGE } = require('../config/constants');

/**
 * Compute progress score based on UoM type.
 */
const computeProgressScore = ({ uom, target, actual, targetDate, actualDate }) => {
  switch (uom) {
    case 'numeric_min': // Higher is better
      if (!target || target === 0) return 0;
      return Math.min(Math.round((actual / target) * 100), 100);

    case 'numeric_max': // Lower is better
      if (!actual || actual === 0) return 100;
      return Math.min(Math.round((target / actual) * 100), 100);

    case 'timeline': {
      if (!actualDate) return 0;
      const target_d = new Date(targetDate);
      const actual_d = new Date(actualDate);
      if (actual_d <= target_d) return 100;
      const daysLate = Math.floor((actual_d - target_d) / (1000 * 60 * 60 * 24));
      return Math.max(0, 100 - daysLate * 5);
    }

    case 'zero': // Zero = success
      return actual === 0 ? 100 : 0;

    default:
      return 0;
  }
};

/**
 * Determine progress status from score.
 */
const getProgressStatus = (score) => {
  if (score === 0) return 'not_started';
  if (score >= 100) return 'completed';
  return 'on_track';
};

/**
 * Validate goal sheet before submission.
 */
const validateSheetForSubmit = (goals) => {
  if (goals.length === 0) throw new Error('At least 1 goal is required');
  if (goals.length > MAX_GOALS) throw new Error(`Maximum ${MAX_GOALS} goals allowed`);

  for (const g of goals) {
    if (g.weightage < MIN_WEIGHTAGE) {
      throw new Error(`Goal "${g.title}" has weightage below minimum ${MIN_WEIGHTAGE}%`);
    }
  }

  const total = goals.reduce((sum, g) => sum + g.weightage, 0);
  if (total !== TOTAL_WEIGHTAGE) {
    throw new Error(`Total weightage must be exactly 100% (currently ${total}%)`);
  }
};

module.exports = { computeProgressScore, getProgressStatus, validateSheetForSubmit };
