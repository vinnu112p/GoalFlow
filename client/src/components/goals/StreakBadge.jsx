import { motion } from 'framer-motion';
import { computeStreak } from '../../utils/streak';

export const StreakBadge = ({ goals }) => {
  const streak = computeStreak(goals);
  if (streak < 2) return null; // Only show for 2+ consecutive quarters

  return (
    <motion.div
      initial={{ scale: 0, rotate: -10 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: 'spring', stiffness: 400, damping: 15 }}
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-orange-600 text-sm font-semibold"
    >
      🔥 {streak}Q Streak
    </motion.div>
  );
};

export default StreakBadge;
