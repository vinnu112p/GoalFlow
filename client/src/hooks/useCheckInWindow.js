import { useMemo } from 'react';
import { getActiveWindow, getWindowLabel, isGoalSettingOpen, isCheckInOpen } from '../utils/checkInWindow';

const useCheckInWindow = (cycle) => {
  const activeWindow = useMemo(() => getActiveWindow(cycle), [cycle]);
  const windowLabel = useMemo(() => getWindowLabel(activeWindow), [activeWindow]);
  const goalSettingOpen = useMemo(() => isGoalSettingOpen(cycle), [cycle]);
  const checkInOpen = useMemo(() => isCheckInOpen(cycle), [cycle]);

  return { activeWindow, windowLabel, goalSettingOpen, checkInOpen };
};

export default useCheckInWindow;
