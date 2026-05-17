import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronUp, Check, RotateCcw, Focus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import ReactConfetti from 'react-confetti';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AppLayout } from '../../components/layout/AppLayout';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { goalService } from '../../services/goal.service';
import { UOM_OPTIONS } from '../../utils/constants';
import { format } from 'date-fns';

export default function ApprovalQueue() {
  const navigate = useNavigate();
  const [teamData, setTeamData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);
  const [returnModal, setReturnModal] = useState(null);
  const [returnComment, setReturnComment] = useState('');
  const [showConfetti, setShowConfetti] = useState(false);
  const [inlineEdits, setInlineEdits] = useState({});
  const [focusOnlyChanged, setFocusOnlyChanged] = useState(true);

  const load = async () => {
    try {
      const res = await goalService.getTeamGoals();
      setTeamData(res.data.data.filter((d) => d.sheet?.sheetStatus === 'submitted'));
    } catch (_) {}
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleApprove = async (employeeId) => {
    setActionLoading(employeeId);
    try {
      // Apply any inline edits first
      const edits = inlineEdits[employeeId] || {};
      for (const [goalId, changes] of Object.entries(edits)) {
        await goalService.inlineEditGoal(goalId, changes);
      }
      await goalService.approveSheet(employeeId);
      toast.success('Goal sheet approved! 🎉');
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 4000);
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Approval failed');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReturn = async () => {
    if (!returnModal) return;
    setActionLoading(returnModal);
    try {
      await goalService.returnSheet(returnModal, returnComment);
      toast.success('Sheet returned for revision');
      setReturnModal(null);
      setReturnComment('');
      await load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Return failed');
    } finally {
      setActionLoading(null);
    }
  };

  const handleInlineEdit = (employeeId, goalId, field, value) => {
    setInlineEdits((prev) => ({
      ...prev,
      [employeeId]: { ...(prev[employeeId] || {}), [goalId]: { ...(prev[employeeId]?.[goalId] || {}), [field]: value } },
    }));
  };

  if (loading) return (
    <AppLayout>
      <div className="flex items-center justify-center h-full"><LoadingSpinner size="lg" /></div>
    </AppLayout>
  );

  return (
    <AppLayout>
      {showConfetti && <ReactConfetti recycle={false} numberOfPieces={250} />}
      <PageWrapper>
        <div className="p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="page-title">Approval Queue</h1>
              <p className="text-sm text-gray-500 mt-1">{teamData.length} sheet{teamData.length !== 1 ? 's' : ''} awaiting review</p>
            </div>
            {teamData.length > 0 && (
              <Button size="sm" onClick={() => navigate('/manager/triage')}>
                ⚡ Quick Triage Mode
              </Button>
            )}
          </div>

          {teamData.length === 0 ? (
            <EmptyState icon="✅" title="All caught up!" description="No goal sheets are pending approval." />
          ) : (
            <div className="space-y-4">
              {teamData.map(({ employee, goals, sheet }) => (
                <div key={employee._id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
                  {(() => {
                    const changedGoals = goals.filter((g) => g.reapprovalRequired);
                    const visibleGoals = focusOnlyChanged && changedGoals.length > 0 ? changedGoals : goals;

                    return (
                      <>
                  {/* Row header */}
                  <div
                    className="flex items-center justify-between p-5 cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => setExpanded(expanded === employee._id ? null : employee._id)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-white font-bold text-sm">
                        {employee.name?.[0]}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{employee.name}</p>
                        <p className="text-xs text-gray-400">{employee.department} · {goals.length} goals · Submitted {sheet?.submittedAt ? format(new Date(sheet.submittedAt), 'MMM d') : ''}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {changedGoals.length > 0 && (
                        <span className="text-[11px] font-semibold px-2 py-1 rounded-full bg-amber-100 text-amber-700 border border-amber-200">
                          {changedGoals.length} reapproval item{changedGoals.length > 1 ? 's' : ''}
                        </span>
                      )}
                      <StatusBadge status={sheet?.sheetStatus} />
                      {expanded === employee._id ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                    </div>
                  </div>

                  {/* Expanded goals */}
                  <AnimatePresence>
                    {expanded === employee._id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-gray-100">
                          {changedGoals.length > 0 && (
                            <div className="px-5 py-3 bg-amber-50 border-b border-amber-100 flex items-center justify-between gap-3">
                              <p className="text-xs text-amber-700 font-medium">
                                Admin unlocked specific goals. Review highlighted rows first.
                              </p>
                              <button
                                type="button"
                                className="text-xs px-2.5 py-1.5 rounded-lg border border-amber-200 bg-white text-amber-700 font-medium hover:bg-amber-100 transition-colors inline-flex items-center gap-1"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setFocusOnlyChanged((prev) => !prev);
                                }}
                              >
                                <Focus size={12} />
                                {focusOnlyChanged ? 'Show all goals' : 'Show changed only'}
                              </button>
                            </div>
                          )}
                          <table className="w-full text-sm">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="text-left py-2.5 px-5 text-xs font-semibold text-gray-500 uppercase">Goal</th>
                                <th className="text-left py-2.5 px-3 text-xs font-semibold text-gray-500 uppercase">UoM</th>
                                <th className="text-left py-2.5 px-3 text-xs font-semibold text-gray-500 uppercase">Target</th>
                                <th className="text-left py-2.5 px-3 text-xs font-semibold text-gray-500 uppercase">Weightage</th>
                              </tr>
                            </thead>
                            <tbody>
                              {visibleGoals.map((g) => {
                                const uomOpt = UOM_OPTIONS.find((u) => u.value === g.uom);
                                const edits = inlineEdits[employee._id]?.[g._id] || {};
                                const isChanged = !!g.reapprovalRequired;
                                return (
                                  <tr key={g._id} className={`border-t hover:bg-gray-50/50 ${isChanged ? 'bg-amber-50/50 border-amber-100' : 'border-gray-50'}`}>
                                    <td className="py-3 px-5">
                                      <p className="font-medium text-gray-800 flex items-center gap-2">
                                        {g.title}
                                        {isChanged && (
                                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-200">
                                            Changed
                                          </span>
                                        )}
                                      </p>
                                      <p className="text-xs text-gray-400">{g.thrustArea}</p>
                                    </td>
                                    <td className="py-3 px-3 text-gray-500 text-xs">{uomOpt?.icon} {uomOpt?.label}</td>
                                    <td className="py-3 px-3">
                                      {g.uom !== 'zero' && g.uom !== 'timeline' ? (
                                        <input
                                          type="number"
                                          defaultValue={g.target}
                                          onChange={(e) => handleInlineEdit(employee._id, g._id, 'target', Number(e.target.value))}
                                          className="w-20 px-2 py-1 border border-gray-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                                        />
                                      ) : (
                                        <span className="text-gray-500 text-xs">{g.targetDate ? format(new Date(g.targetDate), 'MMM d, yyyy') : '—'}</span>
                                      )}
                                    </td>
                                    <td className="py-3 px-3">
                                      <input
                                        type="number"
                                        defaultValue={g.weightage}
                                        min={10}
                                        max={100}
                                        onChange={(e) => handleInlineEdit(employee._id, g._id, 'weightage', Number(e.target.value))}
                                        className="w-16 px-2 py-1 border border-gray-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                                      />
                                      <span className="text-xs text-gray-400 ml-1">%</span>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>

                          {/* Actions */}
                          <div className="flex justify-end gap-3 p-4 bg-gray-50 border-t border-gray-100">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => { setReturnModal(employee._id); setReturnComment(''); }}
                            >
                              <RotateCcw size={14} /> Return
                            </Button>
                            <Button
                              size="sm"
                              variant="success"
                              loading={actionLoading === employee._id}
                              onClick={() => handleApprove(employee._id)}
                            >
                              <Check size={14} /> Approve
                            </Button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                      </>
                    );
                  })()}
                </div>
              ))}
            </div>
          )}
        </div>
      </PageWrapper>

      {/* Return modal */}
      <Modal isOpen={!!returnModal} onClose={() => setReturnModal(null)} title="Return for Revision" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">Provide a reason so the employee knows what to fix.</p>
          <textarea
            value={returnComment}
            onChange={(e) => setReturnComment(e.target.value)}
            rows={3}
            placeholder="e.g. Please clarify the target for Goal 2 and adjust weightage..."
            className="input-field resize-none"
          />
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setReturnModal(null)}>Cancel</Button>
            <Button variant="danger" loading={!!actionLoading} onClick={handleReturn}>Return Sheet</Button>
          </div>
        </div>
      </Modal>
    </AppLayout>
  );
}
