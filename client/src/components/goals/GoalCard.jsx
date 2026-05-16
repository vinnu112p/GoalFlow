import { motion } from 'framer-motion';
import { Lock, Edit2, Trash2, Link, TrendingUp } from 'lucide-react';
import { StatusBadge } from '../ui/Badge';
import { ProgressRing } from '../ui/ProgressRing';
import { UOM_OPTIONS } from '../../utils/constants';

const getLatestScore = (achievements) => {
  if (!achievements?.length) return null;
  const sorted = [...achievements].sort((a, b) => {
    const order = { Q4: 4, Q3: 3, Q2: 2, Q1: 1 };
    return (order[b.quarter] || 0) - (order[a.quarter] || 0);
  });
  return sorted[0]?.progressScore ?? null;
};

export const GoalCard = ({ goal, onEdit, onDelete, index = 0 }) => {
  const uomOpt = UOM_OPTIONS.find((u) => u.value === goal.uom);
  const latestScore = getLatestScore(goal.achievements);
  const canEdit = !goal.isLocked && goal.status !== 'submitted' && goal.status !== 'approved';

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.07 }}
      className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow duration-200 p-5"
    >
      <div className="flex items-start justify-between gap-3">
        {/* Left content */}
        <div className="flex-1 min-w-0">
          {/* Top row: thrust area + badges */}
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span className="text-xs font-medium px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-full">
              {goal.thrustArea}
            </span>
            <StatusBadge status={goal.status} />
            {goal.isShared && (
              <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 bg-purple-50 text-purple-700 rounded-full">
                <Link size={10} /> Shared
              </span>
            )}
            {goal.isLocked && (
              <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full">
                <Lock size={10} /> Locked
              </span>
            )}
          </div>

          {/* Title */}
          <h3 className="text-sm font-semibold text-gray-900 mb-1 leading-snug">{goal.title}</h3>

          {/* Meta row */}
          <div className="flex items-center gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <span>{uomOpt?.icon}</span>
              <span>{uomOpt?.label}</span>
            </span>
            {goal.target != null && (
              <span>Target: <strong className="text-gray-700">{goal.target}</strong></span>
            )}
            {goal.targetDate && (
              <span>By: <strong className="text-gray-700">{new Date(goal.targetDate).toLocaleDateString()}</strong></span>
            )}
          </div>

          {/* Manager comment if returned */}
          {goal.status === 'returned' && goal.managerComment && (
            <div className="mt-2 p-2 bg-amber-50 border border-amber-200 rounded-lg">
              <p className="text-xs text-amber-700">
                <strong>Manager:</strong> {goal.managerComment}
              </p>
            </div>
          )}
        </div>

        {/* Right: weightage + score + actions */}
        <div className="flex flex-col items-end gap-3 flex-shrink-0">
          {/* Weightage pill */}
          <span className="text-sm font-bold text-primary bg-primary-light px-3 py-1 rounded-full">
            {goal.weightage}%
          </span>

          {/* Progress ring if score exists */}
          {latestScore !== null && (
            <ProgressRing percent={latestScore} size={52} color="auto" />
          )}

          {/* Actions */}
          {canEdit && (
            <div className="flex items-center gap-1">
              {onEdit && (
                <button
                  onClick={() => onEdit(goal)}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-primary hover:bg-primary-light transition-colors"
                  title="Edit goal"
                >
                  <Edit2 size={14} />
                </button>
              )}
              {onDelete && !goal.isShared && (
                <button
                  onClick={() => onDelete(goal._id)}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-danger hover:bg-red-50 transition-colors"
                  title="Delete goal"
                >
                  <Trash2 size={14} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
