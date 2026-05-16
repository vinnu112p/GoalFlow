import { motion } from 'framer-motion';

export const ProgressBar = ({ value = 0, max = 100, color = 'primary', height = 'h-2', showLabel = false }) => {
  const percent = Math.min((value / max) * 100, 100);

  const colors = {
    primary: 'bg-primary',
    success: 'bg-success',
    warning: 'bg-warning',
    danger: 'bg-danger',
    info: 'bg-info',
  };

  return (
    <div className="w-full">
      <div className={`w-full bg-gray-100 rounded-full overflow-hidden ${height}`}>
        <motion.div
          className={`${height} rounded-full ${colors[color]}`}
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
      {showLabel && (
        <span className="text-xs text-gray-500 mt-1">{Math.round(percent)}%</span>
      )}
    </div>
  );
};
