import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

const COLOR_CONFIGS = {
  primary: {
    iconBg:   'rgba(74,123,255,0.12)',
    iconColor:'var(--color-primary)',
    accent:   'var(--color-primary)',
    glowDark: 'rgba(74,123,255,0.15)',
  },
  success: {
    iconBg:   'rgba(76,217,100,0.12)',
    iconColor:'var(--color-success)',
    accent:   'var(--color-success)',
    glowDark: 'rgba(76,217,100,0.1)',
  },
  warning: {
    iconBg:   'rgba(255,138,91,0.12)',
    iconColor:'var(--color-warning)',
    accent:   'var(--color-warning)',
    glowDark: 'rgba(255,138,91,0.1)',
  },
  danger: {
    iconBg:   'rgba(255,94,94,0.12)',
    iconColor:'var(--color-danger)',
    accent:   'var(--color-danger)',
    glowDark: 'rgba(255,94,94,0.1)',
  },
  info: {
    iconBg:   'rgba(77,168,255,0.12)',
    iconColor:'var(--color-info)',
    accent:   'var(--color-info)',
    glowDark: 'rgba(77,168,255,0.1)',
  },
};

export const StatCard = ({ label, value, icon: Icon, color = 'primary', trend, trendLabel, suffix = '', index = 0 }) => {
  const countRef = useRef(null);
  const c = COLOR_CONFIGS[color] || COLOR_CONFIGS.primary;

  useEffect(() => {
    if (!countRef.current || typeof value !== 'number') return;
    const obj = { val: 0 };
    gsap.to(obj, {
      val: value,
      duration: 1.4,
      ease: 'power3.out',
      delay: index * 0.08,
      onUpdate: () => {
        if (countRef.current) countRef.current.textContent = Math.round(obj.val) + suffix;
      },
    });
  }, [value]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08, ease: [0.4, 0, 0.2, 1] }}
      className="card card-hover p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider mb-2"
            style={{ color: 'var(--color-text-muted)' }}>
            {label}
          </p>
          <p className="text-3xl font-bold tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
            {typeof value === 'number'
              ? <span ref={countRef}>0{suffix}</span>
              : value}
          </p>
          {trendLabel && (
            <div className="flex items-center gap-1 mt-2 text-xs font-medium"
              style={{ color: trend > 0 ? 'var(--color-success)' : trend < 0 ? 'var(--color-danger)' : 'var(--color-text-muted)' }}>
              {trend > 0 ? <TrendingUp size={11} /> : trend < 0 ? <TrendingDown size={11} /> : <Minus size={11} />}
              <span>{trendLabel}</span>
            </div>
          )}
        </div>

        {Icon && (
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0"
            style={{ background: c.iconBg }}>
            <Icon size={20} style={{ color: c.iconColor }} />
          </div>
        )}
      </div>

      {/* Bottom accent bar */}
      <div className="mt-4 h-0.5 rounded-full overflow-hidden"
        style={{ background: 'var(--color-border)' }}>
        <motion.div
          className="h-full rounded-full"
          style={{ background: c.accent }}
          initial={{ width: 0 }}
          animate={{ width: '60%' }}
          transition={{ delay: index * 0.08 + 0.3, duration: 0.8, ease: 'easeOut' }}
        />
      </div>
    </motion.div>
  );
};
