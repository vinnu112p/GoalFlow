import { motion } from 'framer-motion';
import { predictProgress, getPredictionLabel } from '../../utils/prediction';

export const PredictionBadge = ({ goal }) => {
  const prediction = predictProgress({ uom: goal.uom, target: goal.target, achievements: goal.achievements });
  if (!prediction) return null;

  const { score, isTimeline } = prediction;
  const { label, bg, icon: Icon } = getPredictionLabel(score);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.18 }}
      className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-white border border-gray-100`}
    >
      <Icon size={13} className="shrink-0" />
      <span>
        {isTimeline ? label : `Projected ${score}% by Q4`}
      </span>
    </motion.div>
  );
};

export default PredictionBadge;
