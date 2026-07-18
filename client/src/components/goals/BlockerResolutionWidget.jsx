import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, HelpCircle, Lightbulb, MessageSquare } from 'lucide-react';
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
            className="flex items-center gap-2 text-xs text-gray-400 animate-pulse py-1 pl-8.5"
          >
            <Sparkles size={11} className="text-violet-400 animate-spin" />
            Analyzing blocker and generating ideas...
          </motion.div>
        ) : suggestions ? (
          <motion.div
            key="suggestions"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="pl-8.5 space-y-2 pt-1.5 border-t border-rose-500/5"
          >
            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1">
              <Lightbulb size={11} className="text-amber-500" />
              AI Resolution Strategies
            </span>
            <div className="space-y-2">
              {suggestions.map((item, idx) => (
                <div key={idx} className="p-2 rounded-lg bg-gray-50 dark:bg-gray-900/50 border border-gray-150 dark:border-gray-800/80">
                  <p className="text-xs font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-violet-500" />
                    {item.strategy}
                  </p>
                  <p className="text-[11px] text-gray-600 dark:text-gray-450 mt-1 pl-3 leading-relaxed">
                    {item.action}
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        ) : (
          <div className="pl-8.5">
            <button
              type="button"
              onClick={fetchSuggestions}
              className="text-[10.5px] px-2.5 py-1.5 rounded-lg border border-violet-500/20 text-violet-500 hover:bg-violet-500/10 active:scale-98 transition-all flex items-center gap-1 font-semibold"
            >
              <Sparkles size={11} className="text-violet-500 animate-pulse" />
              Suggest Resolution Strategies
            </button>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
