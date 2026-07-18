import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Send, Lock, BookOpen, Target } from 'lucide-react';
import toast from 'react-hot-toast';
import ReactConfetti from 'react-confetti';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { GoalCard } from '../../components/goals/GoalCard';
import { GoalForm } from '../../components/goals/GoalForm';
import { WeightageBar } from '../../components/ui/WeightageBar';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { StatusBadge } from '../../components/ui/Badge';
import { CloneBanner } from '../../components/goals/CloneBanner';
import StreakBadge from '../../components/goals/StreakBadge';
import useGoals from '../../hooks/useGoals';
import useCheckInWindow from '../../hooks/useCheckInWindow';

export default function MyGoals() {
  const { goals, sheet, cycle, loading, totalWeightage, fetchMyGoals, createGoal, editGoal, deleteGoal, submitSheet } = useGoals();
  const { goalSettingOpen, activeWindow } = useCheckInWindow(cycle);
  const [showForm, setShowForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [showCloneBanner, setShowCloneBanner] = useState(false);
  const navigate = useNavigate();

  useEffect(() => { fetchMyGoals(); }, [fetchMyGoals]);

  useEffect(() => {
    if (goals.length === 0 && activeWindow === 'goal_setting') {
      setShowCloneBanner(true);
    } else {
      setShowCloneBanner(false);
    }
  }, [goals.length, activeWindow]);

  const handleCreate = async (data) => {
    setFormLoading(true);
    try {
      await createGoal(data);
      setShowForm(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create goal');
    } finally {
      setFormLoading(false);
    }
  };

  const handleEdit = async (data) => {
    setFormLoading(true);
    try {
      await editGoal(editingGoal._id, data);
      setEditingGoal(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update goal');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteGoal(id);
      setShowDeleteConfirm(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete goal');
    }
  };

  const handleSubmit = async () => {
    if (totalWeightage !== 100) {
      toast.error('Total weightage must be exactly 100% before submitting');
      return;
    }
    setSubmitLoading(true);
    try {
      await submitSheet();
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 5000);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setSubmitLoading(false);
    }
  };

  const hasEditableUnlockedGoal = goals.some(
    (goal) => !goal.isLocked && goal.status !== 'submitted'
  );

  const canEditGoals = goalSettingOpen || sheet?.sheetStatus === 'returned' || hasEditableUnlockedGoal;
  const canAddMoreGoals = goals.length < 8 && totalWeightage < 100;

  const canSubmit = goals.length > 0
    && (sheet?.sheetStatus === 'draft' || sheet?.sheetStatus === 'returned' || hasEditableUnlockedGoal)
    && canEditGoals;
  const isLocked = !canEditGoals && sheet?.sheetStatus === 'approved';

  if (loading) return (
    <>
      <div className="flex items-center justify-center h-full"><LoadingSpinner size="lg" /></div>
    </>
  );

  return (
    <>
      {showConfetti && <ReactConfetti recycle={false} numberOfPieces={300} />}
      <PageWrapper>
        <div className="p-6 space-y-5">
          <AnimatePresence>
            {showCloneBanner && (
              <CloneBanner
                onCloned={() => {
                  setShowCloneBanner(false);
                  fetchMyGoals();
                }}
                onDismiss={() => setShowCloneBanner(false)}
              />
            )}
          </AnimatePresence>

          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3">
                <h1 className="page-title">My Goals</h1>
                <StreakBadge goals={goals} />
              </div>
              <p className="text-sm text-gray-500 mt-0.5">
                {cycle?.name} · {goals.length}/8 goals
                {sheet && <span className="ml-2"><StatusBadge status={sheet.sheetStatus} /></span>}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {isLocked && (
                <span className="flex items-center gap-1.5 text-sm text-gray-500 bg-gray-100 px-3 py-1.5 rounded-lg">
                  <Lock size={14} /> Goals Locked
                </span>
              )}
              {canEditGoals && !isLocked && canAddMoreGoals && (
                <div className="flex gap-2">
                  <Button variant="secondary" className="flex items-center gap-1.5" onClick={() => navigate('/employee/templates')}>
                    <BookOpen size={15} /> Browse Templates
                  </Button>
                  <Button onClick={() => { setEditingGoal(null); setShowForm(true); }}>
                    <Plus size={16} /> Add Goal
                  </Button>
                </div>
              )}
              {canSubmit && (
                <Button variant="success" loading={submitLoading} onClick={handleSubmit}>
                  <Send size={16} /> Submit for Approval
                </Button>
              )}
            </div>
          </div>

          {/* Weightage bar */}
          {goals.length > 0 && <WeightageBar total={totalWeightage} />}

          {canEditGoals && !isLocked && !canAddMoreGoals && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              Your goal weightage is already at 100%, so adding another goal is disabled. Reduce an existing goal's weightage first if you want to create a new one.
            </div>
          )}

          {/* Goal list */}
          {goals.length === 0 ? (
            <EmptyState
              icon={<Target size={24} />}
              title="No goals added yet"
              description="Add up to 8 goals. Total weightage must equal 100% before submitting."
              action={canEditGoals && (
                <div className="flex flex-wrap justify-center gap-3">
                  <Button variant="secondary" className="flex items-center gap-1.5" onClick={() => navigate('/employee/templates')}>
                    <BookOpen size={15} /> Load OKR Template
                  </Button>
                  <Button onClick={() => setShowForm(true)}>
                    <Plus size={16} /> Add First Goal
                  </Button>
                </div>
              )}
            />
          ) : (
            <motion.div className="space-y-3" initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.07 } } }}>
              {goals.map((g, i) => (
                <GoalCard
                  key={g._id}
                  goal={g}
                  index={i}
                  onEdit={canEditGoals && !isLocked ? (g) => { setEditingGoal(g); setShowForm(true); } : null}
                  onDelete={canEditGoals && !isLocked ? (id) => setShowDeleteConfirm(id) : null}
                />
              ))}
            </motion.div>
          )}

          {/* Returned message */}
          {sheet?.sheetStatus === 'returned' && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
              <p className="font-semibold text-amber-800">Sheet Returned for Revision</p>
              <p className="text-sm text-amber-700 mt-1">Your manager has returned your goals. Please revise and resubmit.</p>
            </div>
          )}
        </div>
      </PageWrapper>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditingGoal(null); }}
        title={editingGoal ? 'Edit Goal' : 'Add New Goal'}
        size="lg"
      >
        <GoalForm
          goal={editingGoal}
          onSubmit={editingGoal ? handleEdit : handleCreate}
          onCancel={() => { setShowForm(false); setEditingGoal(null); }}
          loading={formLoading}
          remainingWeightage={editingGoal ? 100 - (totalWeightage - (editingGoal.weightage || 0)) : 100 - totalWeightage}
        />
      </Modal>

      {/* Delete confirm */}
      <Modal isOpen={!!showDeleteConfirm} onClose={() => setShowDeleteConfirm(null)} title="Delete Goal" size="sm">
        <p className="text-sm text-gray-600 mb-5">Are you sure you want to delete this goal? This cannot be undone.</p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setShowDeleteConfirm(null)}>Cancel</Button>
          <Button variant="danger" onClick={() => handleDelete(showDeleteConfirm)}>Delete</Button>
        </div>
      </Modal>
    </>
  );
}
