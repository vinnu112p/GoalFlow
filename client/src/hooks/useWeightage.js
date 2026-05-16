import { useMemo } from 'react';

const useWeightage = (goals, currentGoalId = null, currentWeightage = 0) => {
  const total = useMemo(() => {
    return goals.reduce((sum, g) => {
      // Exclude the goal being edited, use currentWeightage for it
      if (currentGoalId && g._id === currentGoalId) return sum + currentWeightage;
      return sum + (g.weightage || 0);
    }, 0);
  }, [goals, currentGoalId, currentWeightage]);

  const remaining = 100 - total;
  const isValid = total === 100;
  const isOver = total > 100;

  const status = isValid ? 'valid' : isOver ? 'over' : 'under';

  return { total, remaining, isValid, isOver, status };
};

export default useWeightage;
