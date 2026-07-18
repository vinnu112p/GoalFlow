import { Check, RotateCcw } from 'lucide-react';
import { StatusBadge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { UOM_OPTIONS } from '../../utils/constants';

export const TriageCard = ({ sheet, onApprove, onReturn }) => {
  if (!sheet) return null;

  const changedGoals = sheet.goals.filter((goal) => goal.reapprovalRequired);
  const visibleGoals = changedGoals.length > 0 ? changedGoals : sheet.goals;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-gray-100 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-gray-400 font-semibold">Quick Triage</p>
          <h2 className="text-xl font-semibold text-gray-900 mt-1">{sheet.employee.name}</h2>
          <p className="text-sm text-gray-500 mt-0.5">
            {sheet.employee.department} · {sheet.goals.length} goals
          </p>
        </div>
        <StatusBadge status={sheet.sheet?.sheetStatus} />
      </div>

      {changedGoals.length > 0 && (
        <div className="px-6 py-3 bg-amber-50 border-b border-amber-100 text-xs text-amber-700 font-medium">
          Showing {changedGoals.length} unlocked goal{changedGoals.length > 1 ? 's' : ''} that require reapproval.
        </div>
      )}

      <div className="p-6 space-y-3 max-h-[52vh] overflow-y-auto">
        {visibleGoals.map((goal) => {
          const uom = UOM_OPTIONS.find((opt) => opt.value === goal.uom);
          return (
            <div
              key={goal._id}
              className={`rounded-xl border p-4 ${goal.reapprovalRequired ? 'border-amber-200 bg-amber-50/60' : 'border-gray-100 bg-gray-50'}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                    <span className="truncate">{goal.title}</span>
                    {goal.reapprovalRequired && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-200">
                        Changed
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">{goal.thrustArea}</p>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-primary/10 text-primary">
                  {goal.weightage}%
                </span>
              </div>

              <div className="mt-2 text-xs text-gray-500 flex items-center gap-4">
                <span className="inline-flex items-center gap-1">{uom?.icon && <uom.icon size={12} />} {uom?.label || goal.uom}</span>
                <span>Target: {goal.target ?? '—'}</span>
              </div>

              {goal.managerComment && (
                <div className="mt-3 text-xs text-amber-700 bg-amber-100 border border-amber-200 rounded-lg px-2.5 py-2">
                  <strong>Reason:</strong> {goal.managerComment}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3">
        <Button variant="secondary" onClick={onReturn}>
          <RotateCcw size={14} /> Return
        </Button>
        <Button variant="success" onClick={onApprove}>
          <Check size={14} /> Approve
        </Button>
      </div>
    </div>
  );
};
