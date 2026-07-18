import { motion } from 'framer-motion';
import { CheckCircle2, Clock, Circle } from 'lucide-react';
import { TIMELINE_WINDOWS } from '../../utils/constants';
import { getActiveWindow } from '../../utils/checkInWindow';

const STATUS_STYLES = {
  active: {
    nodeBg:     'var(--color-primary)',
    nodeBorder: 'var(--color-primary)',
    labelColor: 'var(--color-primary)',
    lineColor:  'var(--color-border)',
  },
  done: {
    nodeBg:     'var(--color-success)',
    nodeBorder: 'var(--color-success)',
    labelColor: 'var(--color-success)',
    lineColor:  'var(--color-success)',
  },
  upcoming: {
    nodeBg:     'var(--color-surface)',
    nodeBorder: 'var(--color-border-strong)',
    labelColor: 'var(--color-text-muted)',
    lineColor:  'var(--color-border)',
  },
};

export const QuarterTimeline = ({ cycle }) => {
  const activeWindow = getActiveWindow(cycle);

  const getStatus = (key) => {
    if (!cycle) return 'upcoming';
    if (key === activeWindow) return 'active';
    const now = new Date();
    if (key === 'goal_setting') {
      return now > new Date(cycle.goalSettingClose) ? 'done' : 'upcoming';
    }
    const q = cycle.quarters?.find((q) => q.name === key);
    if (!q) return 'upcoming';
    return now > new Date(q.closes) ? 'done' : 'upcoming';
  };

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-5">
        <h3 className="section-title">Cycle Timeline</h3>
        {cycle && (
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full"
            style={{
              background: 'var(--color-primary-light)',
              color: 'var(--color-primary)',
            }}>
            {cycle.name}
          </span>
        )}
      </div>

      <div className="flex items-start gap-0">
        {TIMELINE_WINDOWS.map((w, i) => {
          const status = getStatus(w.key);
          const isLast = i === TIMELINE_WINDOWS.length - 1;
          const s = STATUS_STYLES[status];

          return (
            <div key={w.key} className="flex items-start flex-1">
              {/* Node + label */}
              <div className="flex flex-col items-center gap-2 flex-shrink-0">
                <div className="relative w-9 h-9 rounded-full flex items-center justify-center"
                  style={{
                    background: status === 'upcoming' ? 'var(--color-surface)' : s.nodeBg,
                    border: `2px solid ${s.nodeBorder}`,
                    boxShadow: status === 'active' ? `0 0 16px var(--color-primary-glow)` : 'none',
                  }}>
                  {status === 'done' && (
                    <CheckCircle2 size={15} className="text-white" />
                  )}
                  {status === 'active' && (
                    <>
                      <span className="absolute w-full h-full rounded-full animate-ping opacity-30"
                        style={{ background: 'var(--color-primary)' }} />
                      <Clock size={13} className="relative z-10 text-white" />
                    </>
                  )}
                  {status === 'upcoming' && (
                    <Circle size={14} style={{ color: 'var(--color-border-strong)' }} />
                  )}
                </div>

                <div className="text-center">
                  <p className="mb-0.5 flex justify-center" style={{ color: s.labelColor }}>{w.icon && <w.icon size={14} />}</p>
                  <p className="text-xs font-semibold leading-tight"
                    style={{ color: s.labelColor }}>
                    {w.label}
                  </p>
                  <p className="text-[10px] mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
                    {w.month}
                  </p>
                </div>
              </div>

              {/* Connector */}
              {!isLast && (
                <div className="flex-1 h-0.5 mt-4 mx-1">
                  <motion.div
                    className="h-full rounded-full"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.6, delay: i * 0.1, ease: 'easeOut' }}
                    style={{ transformOrigin: 'left', background: s.lineColor }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
