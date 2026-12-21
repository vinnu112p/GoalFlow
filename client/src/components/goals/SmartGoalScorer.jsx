import { useState, useEffect, useRef } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { aiService } from '../../services/ai.service';

export const SmartGoalScorer = ({ title, description, target, uom, targetDate, onApplyRewrite }) => {
  const [loading, setLoading] = useState(false);
  const [evaluation, setEvaluation] = useState(null);
  const [error, setError] = useState(null);
  const timeoutRef = useRef(null);

  useEffect(() => {
    if (!title || title.trim().length < 5) {
      setEvaluation(null);
      setError(null);
      return;
    }

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await aiService.scoreGoal({
          title,
          description,
          target: target === '' ? null : Number(target),
          uom,
          targetDate
        });
        
        if (response.data?.success && response.data?.data) {
          setEvaluation(response.data.data);
        } else {
          setError('Could not retrieve evaluation.');
        }
      } catch (err) {
        console.error('AI Score fetch failed:', err);
        setError('Unable to score goal at this time.');
      } finally {
        setLoading(false);
      }
    }, 800); // 800ms debounce

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [title, description, target, uom, targetDate]);

  if (!title || title.trim().length < 5) {
    return null;
  }

  const getScoreColorClass = (score) => {
    if (score >= 8) return 'bg-emerald-500';
    if (score >= 5) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  const getScoreTextClass = (score) => {
    if (score >= 8) return 'text-emerald-500 dark:text-emerald-400';
    if (score >= 5) return 'text-amber-500 dark:text-amber-400';
    return 'text-rose-500 dark:text-rose-400';
  };

  const criteriaLabels = {
    specific: 'Specific',
    measurable: 'Measurable',
    achievable: 'Achievable',
    relevant: 'Relevant',
    timeBound: 'Time-bound'
  };

  return (
    <div
      className="mt-4 p-4 rounded-xl transition-colors duration-150"
      style={{
        background: 'var(--color-surface-2)',
        border: '1px solid var(--color-border)',
      }}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="flex items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--color-text-primary)' }}>
          <CheckCircle2 size={14} strokeWidth={1.5} style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
          SMART Goal Check
        </span>
        {loading && (
          <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
            Scoring...
          </span>
        )}
      </div>

      {error && (
        <p className="text-xs text-rose-500 dark:text-rose-400 mt-1">{error}</p>
      )}

      {!loading && evaluation && (
        <div className="space-y-3.5">
          {/* Overall score */}
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">Overall Quality</span>
            <div className="flex items-baseline gap-0.5">
              <span className={`text-lg font-bold ${getScoreTextClass(evaluation.overallScore)}`}>
                {evaluation.overallScore}
              </span>
              <span className="text-xs text-gray-400">/10</span>
            </div>
          </div>

          {/* Criteria breakdown */}
          {evaluation.scores && (
            <div className="grid grid-cols-5 gap-1.5 pt-1">
              {Object.entries(evaluation.scores).map(([key, score]) => (
                <div key={key} className="space-y-1">
                  <div className="flex justify-between items-center px-0.5">
                    <span className="text-[9px] font-medium text-gray-400 truncate" title={criteriaLabels[key] || key}>
                      {criteriaLabels[key] || key}
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${getScoreColorClass(score)}`}
                      style={{ width: `${score * 10}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Actionable tip */}
          {evaluation.tip && (
            <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-300 text-xs leading-normal">
              <strong>Tip: </strong>{evaluation.tip}
            </div>
          )}

          {/* Rewrite suggestion */}
          {evaluation.rewriteSuggestion && (
            <div className="pt-2 border-t border-gray-150 dark:border-gray-800/80 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-gray-400 font-medium">Suggested SMART alternative:</span>
                <button
                  type="button"
                  onClick={() => onApplyRewrite(evaluation.rewriteSuggestion)}
                  className="text-xs font-medium flex items-center gap-1 hover:underline transition-opacity"
                  style={{ color: 'var(--color-primary)' }}
                >
                  Apply suggestion <ArrowRight size={12} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>
              <p
                className="text-xs font-normal pl-3 py-0.5"
                style={{
                  color: 'var(--color-text-primary)',
                  borderLeft: '2px solid var(--color-primary)',
                }}
              >
                “{evaluation.rewriteSuggestion}”
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
