import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, PlusCircle, Pencil, Trash2, ArrowUpCircle, Unlock, MessageSquare, ShieldAlert, Clock } from 'lucide-react';
import api from '../../services/api';
import { LoadingSpinner } from '../ui/LoadingSpinner';

const getTimelineIcon = (action) => {
  switch (action) {
    case 'GOAL_CREATED':
      return <PlusCircle size={13} className="text-blue-500" />;
    case 'GOAL_UPDATED':
      return <Pencil size={13} className="text-sky-500" />;
    case 'GOAL_DELETED':
      return <Trash2 size={13} className="text-red-500" />;
    case 'GOAL_SUBMITTED':
      return <ArrowUpCircle size={13} className="text-purple-500" />;
    case 'GOAL_APPROVED':
      return <CheckCircle2 size={13} className="text-emerald-500" />;
    case 'GOAL_RETURNED':
      return <AlertCircle size={13} className="text-orange-500" />;
    case 'GOAL_UNLOCKED':
      return <Unlock size={13} className="text-amber-500" />;
    case 'CHECKIN_LOGGED':
      return <CheckCircle2 size={13} className="text-teal-500" />;
    case 'BLOCKER_FLAGGED':
      return <ShieldAlert size={13} className="text-red-500 animate-pulse" />;
    case 'COMMENT_ADDED':
      return <MessageSquare size={13} className="text-indigo-500" />;
    default:
      return <Clock size={13} className="text-gray-400" />;
  }
};

const formatActionName = (action) => {
  return action.replace(/_/g, ' ').toLowerCase();
};

export const GoalActivityFeed = ({ goalId }) => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const fetchTimeline = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/audit/goal/${goalId}`);
        if (res.data.success && active) {
          setLogs(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load goal timeline:', err);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchTimeline();
    return () => { active = false; };
  }, [goalId]);

  if (loading) {
    return (
      <div className="flex justify-center py-4">
        <LoadingSpinner size="sm" />
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className="text-center py-4 text-xs text-gray-400">
        No timeline history recorded for this goal yet.
      </div>
    );
  }

  return (
    <div className="space-y-3 py-2 px-1">
      <h4 className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-2">Goal Timeline</h4>
      <div className="relative pl-4 border-l border-gray-150 dark:border-gray-800 space-y-4 ml-2">
        {logs.map((log, i) => (
          <motion.div
            key={log._id}
            initial={{ opacity: 0, x: -5 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="relative"
          >
            {/* Timeline dot icon wrapper */}
            <span className="absolute -left-[23px] top-0.5 bg-white dark:bg-slate-900 p-0.5 rounded-full border border-gray-150 dark:border-gray-800 flex items-center justify-center">
              {getTimelineIcon(log.action)}
            </span>

            {/* Content */}
            <div className="text-xs">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="font-semibold text-gray-700 dark:text-gray-300">
                  {log.actor?.name || 'System'}
                </span>
                <span className="text-[9px] text-gray-400 capitalize">
                  ({log.actor?.role})
                </span>
                <span className="text-[9px] font-semibold text-indigo-600 dark:text-indigo-400 capitalize bg-indigo-50 dark:bg-indigo-950/20 px-1.5 py-0.5 rounded font-mono">
                  {formatActionName(log.action)}
                </span>
                <span className="text-[9px] text-gray-400 ml-auto">
                  {format(new Date(log.createdAt), 'MMM d, HH:mm')}
                </span>
              </div>

              {/* Specific metadata details */}
              {log.metadata?.comment && (
                <p className="mt-1 text-[11px] italic text-gray-500 bg-gray-50 dark:bg-slate-800/40 p-2 rounded-lg">
                  "{log.metadata.comment}"
                </p>
              )}
              {log.metadata?.reason && (
                <p className="mt-1 text-[11px] text-gray-600 bg-amber-50/50 dark:bg-amber-950/10 p-2 rounded-lg border border-amber-100/50">
                  <strong>Reason:</strong> {log.metadata.reason}
                </p>
              )}
              {log.metadata?.blockerReason && (
                <p className="mt-1 text-[11px] text-red-600 bg-red-50/40 dark:bg-red-950/10 p-2 rounded-lg border border-red-100/30 font-medium">
                  <strong>Blocker:</strong> {log.metadata.blockerReason}
                </p>
              )}
              {log.metadata?.fieldChanged && (
                <p className="mt-1 text-[10px] font-mono text-gray-500">
                  Change: {log.metadata.fieldChanged} (
                  <span className="line-through text-red-500">{String(log.metadata.oldValue)}</span>
                  {' '}&rarr;{' '}
                  <span className="text-green-600 font-semibold">{String(log.metadata.newValue)}</span>)
                </p>
              )}
              {log.metadata?.oldValues && log.metadata?.newValues && (
                <div className="mt-1 text-[10px] font-mono text-gray-500 space-y-0.5 bg-gray-50 dark:bg-slate-800/20 p-2 rounded-lg">
                  {Object.keys(log.metadata.newValues)
                    .filter(k => String(log.metadata.newValues[k]) !== String(log.metadata.oldValues[k]))
                    .map(k => (
                      <div key={k}>
                        <span className="font-semibold text-gray-600 dark:text-gray-400">{k}</span>:{' '}
                        <span className="line-through text-red-400">{String(log.metadata.oldValues[k] ?? '')}</span>
                        {' '}&rarr;{' '}
                        <span className="text-green-600 font-semibold">{String(log.metadata.newValues[k] ?? '')}</span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
export default GoalActivityFeed;
