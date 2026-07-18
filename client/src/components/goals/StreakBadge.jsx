import { Flame } from 'lucide-react';
import { computeStreak } from '../../utils/streak';

export const StreakBadge = ({ goals }) => {
  const streak = computeStreak(goals);
  if (streak < 2) return null; // Only show for 2+ consecutive quarters

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold
                 bg-amber-500/10 text-amber-500 border border-amber-500/20"
      title={`${streak} consecutive quarters with logged progress`}
    >
      <Flame size={12} />
      {streak}Q Streak
    </span>
  );
};

export default StreakBadge;
