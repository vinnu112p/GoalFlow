import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, RefreshCw, CheckCircle2, AlertTriangle, AlertCircle, ListPlus, ShieldAlert } from 'lucide-react';
import { aiService } from '../../services/ai.service';
import { Button } from '../ui/Button';
import toast from 'react-hot-toast';

export const TeamSummaryBrief = ({ cycleId }) => {
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState(null);

  const fetchSummary = async () => {
    if (!cycleId) {
      toast.error('No active cycle detected.');
      return;
    }
    setLoading(true);
    try {
      const response = await aiService.getTeamSummary(cycleId);
      if (response.data?.success && response.data?.data) {
        setSummary(response.data.data);
        toast.success('Team insights generated successfully');
      } else {
        toast.error('Failed to parse AI summary.');
      }
    } catch (err) {
      console.error('Error fetching AI team summary:', err);
      toast.error(err.response?.data?.message || 'Failed to generate summary.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card p-5">
      <div
        className="flex items-center justify-between gap-4 mb-4 pb-3"
        style={{ borderBottom: '1px solid var(--color-border)' }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
            style={{ background: 'var(--color-surface-2)', color: 'var(--color-text-secondary)' }}
          >
            <FileText size={16} strokeWidth={1.5} aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>Team summary briefing</h3>
            <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Summary and suggested follow-ups for the active cycle</p>
          </div>
        </div>
        <Button
          size="sm"
          variant="secondary"
          loading={loading}
          onClick={fetchSummary}
          className="text-xs shrink-0"
        >
          {summary ? <><RefreshCw size={13} strokeWidth={1.5} /> Regenerate</> : 'Generate summary'}
        </Button>
      </div>

      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4 py-3 animate-pulse"
          >
            <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-1/3 mb-2" />
            <div className="grid grid-cols-3 gap-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-200 dark:bg-gray-800 rounded-xl" />
              ))}
            </div>
            <div className="space-y-2">
              <div className="h-3.5 bg-gray-200 dark:bg-gray-800 rounded w-5/6" />
              <div className="h-3.5 bg-gray-200 dark:bg-gray-800 rounded w-full" />
              <div className="h-3.5 bg-gray-200 dark:bg-gray-800 rounded w-4/5" />
            </div>
          </motion.div>
        ) : summary ? (
          <motion.div
            key="content"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            {/* Headline */}
            {summary.headline && (
              <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 italic leading-relaxed pl-3 border-l-2 border-violet-500">
                "{summary.headline}"
              </p>
            )}

            {/* Counts */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-xl border border-emerald-500/10 bg-emerald-500/[0.02] text-center">
                <p className="text-[10px] text-gray-400 font-medium">On Track</p>
                <div className="flex items-center justify-center gap-1 mt-1 text-emerald-500">
                  <CheckCircle2 size={13} />
                  <span className="text-base font-bold leading-none">{summary.onTrackCount || 0}</span>
                </div>
              </div>
              <div className="p-3 rounded-xl border border-amber-500/10 bg-amber-500/[0.02] text-center">
                <p className="text-[10px] text-gray-400 font-medium">At Risk</p>
                <div className="flex items-center justify-center gap-1 mt-1 text-amber-500">
                  <AlertTriangle size={13} />
                  <span className="text-base font-bold leading-none">{summary.atRiskCount || 0}</span>
                </div>
              </div>
              <div className="p-3 rounded-xl border border-rose-500/10 bg-rose-500/[0.02] text-center">
                <p className="text-[10px] text-gray-400 font-medium">Blocked</p>
                <div className="flex items-center justify-center gap-1 mt-1 text-rose-500">
                  <ShieldAlert size={13} />
                  <span className="text-base font-bold leading-none">{summary.blockedCount || 0}</span>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4 pt-1">
              {/* Insights */}
              {summary.insights && summary.insights.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                    <AlertCircle size={11} className="text-violet-500" />
                    Key Progress Insights
                  </h4>
                  <ul className="space-y-1.5">
                    {summary.insights.map((insight, idx) => (
                      <motion.li
                        key={idx}
                        initial={{ opacity: 0, x: -4 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.08 }}
                        className="text-xs text-gray-600 dark:text-gray-300 leading-normal pl-4 relative before:content-[''] before:absolute before:left-1 before:top-2 before:w-1.5 before:h-1.5 before:bg-violet-400 dark:before:bg-violet-500 before:rounded-full"
                      >
                        {insight}
                      </motion.li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Recommended Actions */}
              {summary.recommendedActions && summary.recommendedActions.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1">
                    <ListPlus size={11} className="text-violet-500" />
                    Suggested Action Plan
                  </h4>
                  <ul className="space-y-1.5">
                    {summary.recommendedActions.map((action, idx) => (
                      <motion.li
                        key={idx}
                        initial={{ opacity: 0, x: -4 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: (idx + 3) * 0.08 }}
                        className="text-xs text-gray-600 dark:text-gray-300 leading-normal pl-4 relative before:content-[''] before:absolute before:left-1 before:top-2 before:w-1.5 before:h-1.5 before:bg-emerald-400 dark:before:bg-emerald-500 before:rounded-full"
                      >
                        {action}
                      </motion.li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-6 text-center"
          >
            <FileText size={20} strokeWidth={1.5} className="mb-2" style={{ color: 'var(--color-text-muted)' }} aria-hidden="true" />
            <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>No summary generated for this cycle yet.</p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>Select Generate summary to review team status.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
