import { isWithinInterval } from 'date-fns';

export const getActiveWindow = (cycle) => {
  if (!cycle) return null;
  const now = new Date();

  if (isWithinInterval(now, { start: new Date(cycle.goalSettingOpen), end: new Date(cycle.goalSettingClose) })) {
    return 'goal_setting';
  }

  for (const q of cycle.quarters || []) {
    if (isWithinInterval(now, { start: new Date(q.opens), end: new Date(q.closes) })) {
      return q.name;
    }
  }

  return null;
};

export const isGoalSettingOpen = (cycle) => getActiveWindow(cycle) === 'goal_setting';

export const isCheckInOpen = (cycle) => {
  const w = getActiveWindow(cycle);
  return w && w !== 'goal_setting';
};

export const getWindowLabel = (window) => {
  if (!window) return 'No Active Window';
  if (window === 'goal_setting') return 'Goal Setting Open';
  return `${window} Check-in Open`;
};
