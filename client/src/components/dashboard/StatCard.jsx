import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export const StatCard = ({ label, value, icon: Icon, color = 'primary', trend, trendLabel, index = 0 }) => {
  const countRef = useRef(null);

  const colorMap = {
    primary: { bg: 'bg-primary-light', icon: 'text-primary', border: 'border-indigo-100' },
    success: { bg: 'bg-green-50',      icon: 'text-success',  border: 'border-green-100' },
    warning: { bg: 'bg-amber-50',      icon: 'text-warning',  border: 'border-amber-100' },
    danger:  { bg: 'bg-red-50',        icon: 'text-danger',   border: 'border-red-100' },
    info:    { bg: 'bg-blue-50',       icon: 'text-info',     border: 'border-blue-100' },
  };

  const c = colorMap[color] || colorMap.primary;

  useEffect(() => {
    if (!countRef.current || typeof value !== 'number') return;
    const obj = { val: 0 };
    gsap.to(obj, {
      val: value,
      duration: 1.2,
      ease: 'power2.out',
      onUpdate: () => {
        if (countRef.current) countRef.current.textContent = Math.round(obj.val);
      },
    });
  }, [value]);

  const TrendIcon = trend > 0 ? TrendingUp : trend < 0 ? TrendingDown : Minus;
  const trendColor = trend > 0 ? 'text-success' : trend < 0 ? 'text-danger' : 'text-gray-400';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.08 }}
      className={`bg-white rounded-xl border ${c.border} shadow-sm p-5`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-1">{label}</p>
          <p className="text-3xl font-bold text-gray-900">
            {typeof value === 'number' ? (
              <span ref={countRef}>0</span>
            ) : (
              value
            )}
          </p>
          {trendLabel && (
            <div className={`flex items-center gap-1 mt-1 text-xs ${trendColor}`}>
              <TrendIcon size={12} />
              <span>{trendLabel}</span>
            </div>
          )}
        </div>
        {Icon && (
          <div className={`w-10 h-10 rounded-xl ${c.bg} flex items-center justify-center`}>
            <Icon size={20} className={c.icon} />
          </div>
        )}
      </div>
    </motion.div>
  );
};
