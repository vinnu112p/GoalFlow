import { motion } from 'framer-motion';
import { CheckCircle, Circle, Clock } from 'lucide-react';
import { TIMELINE_WINDOWS } from '../../utils/constants';
import { getActiveWindow } from '../../utils/checkInWindow';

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
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">Cycle Timeline</h3>
      <div className="flex items-center gap-0">
        {TIMELINE_WINDOWS.map((w, i) => {
          const status = getStatus(w.key);
          const isLast = i === TIMELINE_WINDOWS.length - 1;

          return (
            <div key={w.key} className="flex items-center flex-1">
              {/* Node */}
              <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
                <div className={`relative flex items-center justify-center w-9 h-9 rounded-full border-2 transition-all
                  ${status === 'active'   ? 'border-primary bg-primary-light' :
                    status === 'done'     ? 'border-success bg-green-50' :
                                           'border-gray-200 bg-white'}`}
                >
                  {status === 'done' && <CheckCircle size={16} className="text-success" />}
                  {status === 'active' && (
                    <>
                      <span className="absolute w-full h-full rounded-full bg-primary/20 animate-ping" />
                      <Clock size={14} className="text-primary relative z-10" />
                    </>
                  )}
                  {status === 'upcoming' && <Circle size={16} className="text-gray-300" />}
                </div>
                <div className="text-center">
                  <p className={`text-xs font-semibold ${status === 'active' ? 'text-primary' : status === 'done' ? 'text-success' : 'text-gray-400'}`}>
                    {w.icon}
                  </p>
                  <p className={`text-xs font-medium leading-tight ${status === 'active' ? 'text-primary' : status === 'done' ? 'text-gray-700' : 'text-gray-400'}`}>
                    {w.label}
                  </p>
                  <p className="text-xs text-gray-400">{w.month}</p>
                </div>
              </div>

              {/* Connector line */}
              {!isLast && (
                <div className="flex-1 h-0.5 mx-1 mb-8">
                  <motion.div
                    className={`h-full rounded-full ${status === 'done' ? 'bg-success' : 'bg-gray-200'}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                    style={{ transformOrigin: 'left' }}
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
