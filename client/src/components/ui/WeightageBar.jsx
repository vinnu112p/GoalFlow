import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';

export const WeightageBar = ({ total }) => {
  const clamped = Math.min(total, 100);
  const isValid = total === 100;
  const isOver  = total > 100;

  const getConfig = () => {
    if (isValid) return {
      barColor:   'var(--color-success)',
      textColor:  'var(--color-success)',
      bgColor:    'var(--color-success-light)',
      borderColor:'var(--color-success)',
      message:    'Ready to submit — weightage is 100%',
      icon:       true,
    };
    if (isOver) return {
      barColor:   'var(--color-danger)',
      textColor:  'var(--color-danger)',
      bgColor:    'var(--color-danger-light)',
      borderColor:'var(--color-danger)',
      message:    `Exceeds 100% — reduce by ${total - 100}%`,
    };
    return {
      barColor:   'var(--color-primary)',
      textColor:  'var(--color-primary)',
      bgColor:    'var(--color-primary-light)',
      borderColor:'var(--color-primary)',
      message:    `${100 - total}% remaining to reach 100%`,
    };
  };

  const cfg = getConfig();

  return (
    <div className="card p-4" style={{
      border: `1px solid ${cfg.borderColor}22`,
      background: cfg.bgColor,
    }}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {cfg.icon && <CheckCircle2 size={14} style={{ color: cfg.textColor }} />}
          <span className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            Total Weightage
          </span>
        </div>
        <span className="text-lg font-bold" style={{ color: cfg.textColor }}>
          {total}%
        </span>
      </div>

      {/* Bar track */}
      <div className="w-full h-2 rounded-full overflow-hidden"
        style={{ background: 'var(--color-border)' }}>
        <motion.div
          className="h-full rounded-full"
          style={{ background: cfg.barColor }}
          animate={{ width: `${clamped}%` }}
          transition={{ type: 'spring', stiffness: 200, damping: 25 }}
        />
      </div>

      <p className="text-xs font-medium mt-2" style={{ color: cfg.textColor }}>
        {cfg.message}
      </p>
    </div>
  );
};
