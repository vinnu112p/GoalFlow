import { motion } from 'framer-motion';

const COLOR_MAP = {
  primary: 'var(--color-primary)',
  success: 'var(--color-success)',
  warning: 'var(--color-warning)',
  danger:  'var(--color-danger)',
  info:    'var(--color-info)',
};

export const ProgressBar = ({ value = 0, max = 100, color = 'primary', height = 'h-1.5', showLabel = false }) => {
  const percent = Math.min((value / max) * 100, 100);
  const barColor = COLOR_MAP[color] || COLOR_MAP.primary;

  return (
    <div className="w-full">
      <div className={`w-full rounded-full overflow-hidden ${height}`}
        style={{ background: 'var(--color-border)' }}>
        <motion.div
          className={`${height} rounded-full`}
          style={{ background: barColor }}
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
      {showLabel && (
        <span className="text-xs mt-1" style={{ color: 'var(--color-text-muted)' }}>
          {Math.round(percent)}%
        </span>
      )}
    </div>
  );
};
