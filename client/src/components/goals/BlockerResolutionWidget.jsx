import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle, Lightbulb, Loader2 } from 'lucide-react';
import { aiService } from '../../services/ai.service';
import toast from 'react-hot-toast';

export const BlockerResolutionWidget = ({ goalTitle, blockerReason }) => {
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState(null);

  const fetchSuggestions = async (e) => {
    e.stopPropagation(); // Avoid triggering card actions
    setLoading(true);
    try {
      const response = await aiService.getBlockerResolution({ goalTitle, blockerReason });
      if (response.data?.success && response.data?.data?.suggestions) {
        setSuggestions(response.data.data.suggestions);
      } else {
        toast.error('Could not load suggestions.');
      }
    } catch (err) {
      console.error('Error fetching blocker resolution:', err);
      toast.error('Failed to load resolution suggestions.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-3 p-3.5 rounded-xl border border-rose-500/10 bg-rose-500/[0.01] dark:bg-rose-500/[0.005] space-y-3">
      <div className="flex items-start gap-2.5">
        <div className="w-6 h-6 rounded-lg bg-rose-500/10 flex items-center justify-center text-rose-500 flex-shrink-0 mt-0.5">
          <HelpCircle size={13} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-gray-800 dark:text-gray-200">Flagged Blocker Reason</p>
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5 italic">
            "{blockerReason || 'No reason provided'}"
          </p>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 text-xs py-1 pl-8"
            style={{ color: 'var(--color-text-muted)' }}
          >
            <Loader2 size={13} strokeWidth={1.5} className="animate-spin" aria-hidden="true" />
            Drafting resolution steps...
          </motion.div>
        ) : suggestions ? (
          <motion.div
            key="suggestions"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="pl-8 space-y-2 pt-2"
            style={{ borderTop: '1px solid var(--color-border)' }}
          >
            <span className="text-xs font-medium flex items-center gap-1.5" style={{ color: 'var(--color-text-secondary)' }}>
              <Lightbulb size={13} strokeWidth={1.5} style={{ color: 'var(--color-warning)' }} aria-hidden="true" />
              Suggested resolution steps
            </span>
            <div className="space-y-2">
              {suggestions.map((item, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-lg"
                  style={{
                    background: 'var(--color-surface-2)',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  <p className="text-xs font-medium flex items-center gap-1.5" style={{ color: 'var(--color-text-primary)' }}>
                    <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: 'var(--color-primary)' }} aria-hidden="true" />
                    {item.strategy}
                  </p>
                  <p className="text-xs mt-1 pl-3 leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                    {item.action}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        ) : (
          <div className="pl-8">
            <button
              type="button"
              onClick={fetchSuggestions}
              className="text-xs px-3 py-1.5 rounded-lg transition-colors duration-150 flex items-center gap-1.5 font-medium"
              style={{
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border-strong)',
                color: 'var(--color-text-primary)',
              }}
            >
              <Lightbulb size={13} strokeWidth={1.5} style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
              Suggest resolution steps
            </button>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
