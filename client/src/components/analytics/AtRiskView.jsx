import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, AlertCircle, ChevronDown, ChevronUp, User, Target, ShieldAlert } from 'lucide-react';
import { analyticsService } from '../../services/analytics.service';
import { ProgressBar } from '../ui/ProgressBar';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import toast from 'react-hot-toast';

export const AtRiskView = ({ cycleId }) => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedEmployee, setExpandedEmployee] = useState(null);

  useEffect(() => {
    if (!cycleId) return;

    setLoading(true);
    analyticsService.getAtRiskEmployees(cycleId)
      .then((res) => {
        if (res.data?.success && res.data?.data) {
          setData(res.data.data);
        }
      })
      .catch((err) => {
        console.error('Failed to fetch prediction insights:', err);
        toast.error('Could not load at-risk employee metrics.');
      })
      .finally(() => setLoading(false));
  }, [cycleId]);

  const toggleExpand = (empId) => {
    setExpandedEmployee(expandedEmployee === empId ? null : empId);
  };

  if (loading) {
    return (
      <div className="card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <LoadingSpinner size="sm" />
          <span className="text-xs text-gray-500 font-medium">Calculating risk predictions...</span>
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="card p-6 flex flex-col items-center justify-center text-center">
        <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-3">
          <ShieldAlert size={20} />
        </div>
        <h3 className="text-xs font-bold text-gray-900 dark:text-gray-100">All Team Members on Track</h3>
        <p className="text-[10px] text-gray-400 max-w-xs mt-1">No employees are currently predicted to miss their completion goals or suffer from active blocker conditions.</p>
      </div>
    );
  }

  return (
    <div className="card p-5 space-y-4">
      <div className="border-b border-gray-100 dark:border-gray-800 pb-3">
        <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
          <AlertTriangle size={15} className="text-amber-500" />
          At-Risk / Blocked Predictions
        </h3>
        <p className="text-[11px] text-gray-400 mt-0.5">Employees projected to finish below 60% completion or experiencing blocker flags</p>
      </div>

      <div className="space-y-3">
        {data.map((item, idx) => {
          const emp = item.employee;
          const isExpanded = expandedEmployee === emp._id;
          
          return (
            <div key={emp._id} className="border border-gray-100 dark:border-gray-800/80 rounded-xl overflow-hidden bg-gray-50/50 dark:bg-white/[0.01]">
              <div
                onClick={() => toggleExpand(emp._id)}
                className="p-4 flex items-center justify-between gap-4 cursor-pointer hover:bg-gray-100/30 dark:hover:bg-white/[0.02] transition-colors"
              >
                <div className="flex-1 min-w-0 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-500 shrink-0">
                    <User size={14} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-bold text-gray-900 dark:text-gray-100 truncate">{emp.name}</h4>
                    <p className="text-[10px] text-gray-400 truncate">{emp.department} · {item.totalGoals} goals</p>
                  </div>
                </div>

                <div className="flex items-center gap-5 shrink-0">
                  {/* Indicators */}
                  <div className="flex items-center gap-1.5">
                    {item.isBlocked && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-500 text-[10px] font-bold border border-rose-500/20">
                        <AlertCircle size={10} /> Blocked
                      </span>
                    )}
                    {item.isAtRisk && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-500 text-[10px] font-bold border border-amber-500/20">
                        <AlertTriangle size={10} /> At Risk
                      </span>
                    )}
                  </div>

                  {/* Projected Completion Bar */}
                  <div className="w-32 text-right hidden sm:block">
                    <div className="flex justify-between text-[10px] font-semibold mb-1">
                      <span className="text-gray-400">Projected:</span>
                      <span className={item.projectedScore < 50 ? 'text-rose-500' : 'text-amber-500'}>{item.projectedScore}%</span>
                    </div>
                    <ProgressBar
                      value={item.projectedScore}
                      max={100}
                      color={item.projectedScore < 50 ? 'danger' : 'warning'}
                    />
                  </div>

                  {/* Expand icon */}
                  <div>
                    {isExpanded ? <ChevronUp size={14} className="text-gray-400" /> : <ChevronDown size={14} className="text-gray-400" />}
                  </div>
                </div>
              </div>

              {/* Collapsible Details */}
              <AnimatePresence initial={false}>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    exit={{ height: 0 }}
                    className="overflow-hidden border-t border-gray-100 dark:border-gray-800/80"
                  >
                    <div className="p-4 bg-white/50 dark:bg-black/[0.04] space-y-3">
                      <h5 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                        <Target size={11} className="text-primary" /> Goal Breakdown & Projections
                      </h5>
                      <div className="space-y-2">
                        {item.goals.map((g, gIdx) => (
                          <div key={g.goalId} className="flex flex-col gap-1.5 p-2.5 rounded-lg border border-gray-100/60 dark:border-gray-800 bg-white dark:bg-white/[0.01]">
                            <div className="flex justify-between items-start gap-3">
                              <span className="text-xs font-semibold text-gray-800 dark:text-gray-200 line-clamp-1">{g.title}</span>
                              <span className="text-[10px] font-medium text-gray-400 shrink-0">Wt: {g.weightage}%</span>
                            </div>

                            <div className="grid grid-cols-2 gap-4 text-[10px]">
                              <div>
                                <span className="text-gray-400">Current Progress:</span>{' '}
                                <span className="font-semibold text-gray-700 dark:text-gray-300">{g.currentProgress}%</span>
                              </div>
                              <div>
                                <span className="text-gray-400">Projected:</span>{' '}
                                <span className="font-semibold text-primary">{g.projectedProgress}%</span>
                              </div>
                            </div>

                            {/* Blocker alert if blocked */}
                            {g.blockingStatus?.state === 'directly_blocked' && (
                              <div className="mt-1 p-2 rounded bg-rose-500/15 border border-rose-500/20 text-[10px] text-rose-700 dark:text-rose-400 flex items-start gap-1.5">
                                <AlertCircle size={12} className="shrink-0 mt-0.5" />
                                <div>
                                  <strong>Directly Blocked:</strong> {g.blockingStatus.reason || 'No explanation provided'}
                                </div>
                              </div>
                            )}

                            {g.blockingStatus?.state === 'indirectly_blocked' && (
                              <div className="mt-1 p-2 rounded bg-amber-500/15 border border-amber-500/20 text-[10px] text-amber-700 dark:text-amber-400 flex items-start gap-1.5">
                                <AlertCircle size={12} className="shrink-0 mt-0.5" />
                                <div>
                                  <strong>Blocked by Upstream Dependency:</strong> Goal depends on blocked goal <strong className="font-bold">"{g.blockingStatus.blockedByGoalTitle}"</strong>.
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AtRiskView;
