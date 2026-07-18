import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { Lock, Edit2, Trash2, Link, TrendingUp, AlertCircle, History, MessageSquare, Clock } from 'lucide-react';
import { StatusBadge } from '../ui/Badge';
import { ProgressRing } from '../ui/ProgressRing';
import { UOM_OPTIONS } from '../../utils/constants';
import PredictionBadge from './PredictionBadge';
import VersionHistoryModal from './VersionHistoryModal';
import { CommentThread } from './CommentThread';
import { GoalActivityFeed } from './GoalActivityFeed';
import { BlockerResolutionWidget } from './BlockerResolutionWidget';

const getLatestBlockedAchievement = (achievements) => {
  if (!achievements?.length) return null;
  const sorted = [...achievements].sort((a, b) => {
    const order = { Q4: 4, Q3: 3, Q2: 2, Q1: 1 };
    return (order[b.quarter] || 0) - (order[a.quarter] || 0);
  });
  const latest = sorted[0];
  return latest?.isBlocked ? latest : null;
};

const getLatestScore = (achievements) => {
  if (!achievements?.length) return null;
  const sorted = [...achievements].sort((a, b) => {
    const order = { Q4: 4, Q3: 3, Q2: 2, Q1: 1 };
    return (order[b.quarter] || 0) - (order[a.quarter] || 0);
  });
  return sorted[0]?.progressScore ?? null;
};

const SCORE_COLOR = (score) => {
  if (score === null) return 'var(--color-text-muted)';
  if (score >= 80) return 'var(--color-success)';
  if (score >= 50) return 'var(--color-warning)';
  return 'var(--color-danger)';
};

export const GoalCard = ({ goal, onEdit, onDelete, index = 0 }) => {
  const [showHistory, setShowHistory] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [showTimeline, setShowTimeline] = useState(false);
  const uomOpt = UOM_OPTIONS.find((u) => u.value === goal.uom);
  const latestScore = getLatestScore(goal.achievements);
  const blockedAchievement = getLatestBlockedAchievement(goal.achievements);
  const canEdit = !goal.isLocked && goal.status !== 'submitted';
  const isReturned = goal.status === 'returned';

  return (
    <>
      <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.06, ease: [0.4, 0, 0.2, 1] }}
      className="card card-hover p-5 group"
    >
      <div className="flex items-start gap-4">
        {/* Left: content */}
        <div className="flex-1 min-w-0">
          {/* Top row */}
          <div className="flex items-center gap-2 flex-wrap mb-2.5">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full"
              style={{
                background: 'var(--color-primary-light)',
                color: 'var(--color-primary)',
              }}>
              {goal.thrustArea}
            </span>
            <StatusBadge status={goal.status} />
            {goal.isShared && (
              <span className="badge text-[10px]"
                style={{
                  background: 'rgba(139,92,246,0.1)',
                  color: '#8B5CF6',
                  border: '1px solid rgba(139,92,246,0.2)',
                }}>
                <Link size={9} /> Shared
              </span>
            )}
            {goal.isLocked && (
              <span className="badge text-[10px]"
                style={{
                  background: 'var(--color-surface-2)',
                  color: 'var(--color-text-muted)',
                  border: '1px solid var(--color-border)',
                }}>
                <Lock size={9} /> Locked
              </span>
            )}
          </div>

          {/* Title */}
          <h3 className="text-sm font-semibold leading-snug mb-2"
            style={{ color: 'var(--color-text-primary)' }}>
            {goal.title}
          </h3>

          {/* Meta */}
          <div className="flex items-center gap-4 text-xs" style={{ color: 'var(--color-text-muted)' }}>
            <span className="flex items-center gap-1">
              <span className="flex items-center">{uomOpt?.icon && <uomOpt.icon size={12} />}</span>
              <span>{uomOpt?.label}</span>
            </span>
            {goal.target != null && (
              <span>
                Target: <strong style={{ color: 'var(--color-text-secondary)' }}>{goal.target}</strong>
              </span>
            )}
            {goal.targetDate && (
              <span>
                By: <strong style={{ color: 'var(--color-text-secondary)' }}>
                  {new Date(goal.targetDate).toLocaleDateString()}
                </strong>
              </span>
            )}
          </div>

          {/* Prediction badge (projected Q4 score) */}
          {goal.achievements?.length > 0 && (
            <div className="mt-3">
              <PredictionBadge goal={goal} />
            </div>
          )}

          {/* Manager comment */}
          {isReturned && goal.managerComment && (
            <div className="mt-3 p-2.5 rounded-xl flex items-start gap-2"
              style={{
                background: 'var(--color-warning-light)',
                border: '1px solid var(--color-warning)22',
              }}>
              <AlertCircle size={13} style={{ color: 'var(--color-warning)', marginTop: 1, flexShrink: 0 }} />
              <p className="text-xs" style={{ color: 'var(--color-warning)' }}>
                <strong>Manager:</strong> {goal.managerComment}
              </p>
            </div>
          )}

          {/* Dynamic Blocker status alerts */}
          {goal.effectiveBlockingStatus?.state === 'directly_blocked' && (
            <div className="mt-3 p-2.5 rounded-xl flex items-start gap-2 bg-red-500/10 border border-red-500/20">
              <AlertCircle size={14} className="text-red-500 shrink-0 mt-0.5" />
              <div className="text-xs text-red-650 dark:text-red-400">
                <strong>Directly Blocked:</strong> {goal.effectiveBlockingStatus.reason || 'Waiting for resolution'}
              </div>
            </div>
          )}

          {goal.effectiveBlockingStatus?.state === 'indirectly_blocked' && (
            <div className="mt-3 p-2.5 rounded-xl flex items-start gap-2 bg-amber-500/10 border border-amber-500/20">
              <AlertCircle size={14} className="text-amber-500 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-650 dark:text-amber-400">
                <strong>Blocked by Dependency:</strong> Upstream goal <strong className="font-semibold">"{goal.effectiveBlockingStatus.blockedByGoalTitle}"</strong> is blocked.
              </div>
            </div>
          )}

          {/* Dependencies List */}
          {goal.dependsOn && goal.dependsOn.length > 0 && (
            <div className="mt-3 text-xs flex flex-wrap items-center gap-x-2 gap-y-1 text-gray-500">
              <span className="font-semibold text-gray-400 dark:text-gray-500">Depends on:</span>
              {goal.dependsOn.map((dep) => (
                <span key={dep._id || dep} className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800/30 border border-gray-150 dark:border-gray-800 text-[10px] text-gray-650 dark:text-gray-450 font-medium">
                  <Link size={9} /> {dep.title || 'Dependency'}
                </span>
              ))}
            </div>
          )}

          {/* AI Blocker Resolution Suggestions */}
          {blockedAchievement && (
            <BlockerResolutionWidget
              goalTitle={goal.title}
              blockerReason={blockedAchievement.blockerReason}
            />
          )}
        </div>

        {/* Right: weightage + score + actions */}
        <div className="flex flex-col items-end gap-2.5 flex-shrink-0">
          {/* Weightage pill */}
          <span className="text-xs font-bold px-3 py-1 rounded-full"
            style={{
              background: 'var(--color-primary-light)',
              color: 'var(--color-primary)',
            }}>
            {goal.weightage}%
          </span>

          {/* Progress ring */}
          {latestScore !== null && (
            <ProgressRing percent={latestScore} size={48} color="auto" />
          )}

          {/* Actions */}
          {canEdit && (
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              {onEdit && (
                <button
                  onClick={() => onEdit(goal)}
                  className="p-1.5 rounded-lg transition-all duration-150 hover:scale-110"
                  style={{
                    color: 'var(--color-text-muted)',
                    background: 'var(--color-surface-2)',
                  }}
                  title="Edit goal"
                >
                  <Edit2 size={13} />
                </button>
              )}
              {onDelete && !goal.isShared && (
                <button
                  onClick={() => onDelete(goal._id)}
                  className="p-1.5 rounded-lg transition-all duration-150 hover:scale-110"
                  style={{
                    color: 'var(--color-text-muted)',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.color = 'var(--color-danger)'; e.currentTarget.style.background = 'var(--color-danger-light)'; }}
                  onMouseLeave={e => { e.currentTarget.style.color = 'var(--color-text-muted)'; e.currentTarget.style.background = 'transparent'; }}
                  title="Delete goal"
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          )}

          {/* History button (always visible) */}
          <div className="mt-2 flex gap-3">
            <button onClick={() => setShowHistory(true)} className="text-xs text-gray-400 hover:text-primary transition-colors">
              <History size={12} className="inline -mt-px mr-1" />History
            </button>
            <button
              onClick={() => {
                setShowComments((value) => !value);
                setShowTimeline(false);
              }}
              className="text-xs text-gray-400 hover:text-primary transition-colors"
            >
              <MessageSquare size={12} className="inline -mt-px mr-1" />Comments
            </button>
            <button
              onClick={() => {
                setShowTimeline((value) => !value);
                setShowComments(false);
              }}
              className="text-xs text-gray-400 hover:text-primary transition-colors"
            >
              <Clock size={12} className="inline -mt-px mr-1" />Timeline
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <CommentThread goalId={goal._id} />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showTimeline && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden mt-3 pt-3 border-t border-gray-100 dark:border-gray-800"
          >
            <GoalActivityFeed goalId={goal._id} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
      {showHistory && (
        <VersionHistoryModal
          goalId={goal._id}
          goalTitle={goal.title}
          onClose={() => setShowHistory(false)}
        />
      )}
    </>
  );
};
