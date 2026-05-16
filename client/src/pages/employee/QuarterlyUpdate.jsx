import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { CheckCircle } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AppLayout } from '../../components/layout/AppLayout';
import { AchievementInput } from '../../components/goals/AchievementInput';
import { Modal } from '../../components/ui/Modal';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { ProgressRing } from '../../components/ui/ProgressRing';
import { Card, CardBody } from '../../components/ui/Card';
import useGoals from '../../hooks/useGoals';
import useCheckInWindow from '../../hooks/useCheckInWindow';
import { checkinService } from '../../services/checkin.service';
import { UOM_OPTIONS } from '../../utils/constants';

export default function QuarterlyUpdate() {
  const { goals, cycle, loading, fetchMyGoals } = useGoals();
  const { checkInOpen, activeWindow, windowLabel } = useCheckInWindow(cycle);
  const [selectedGoal, setSelectedGoal] = useState(null);
  const [submitLoading, setSubmitLoading] = useState(false);

  useEffect(() => { fetchMyGoals(); }, [fetchMyGoals]);

  const approvedGoals = goals.filter((g) => g.isLocked);

  const getQuarterAchievement = (goal) =>
    goal.achievements?.find((a) => a.quarter === activeWindow);

  const handleLogAchievement = async (data) => {
    setSubmitLoading(true);
    try {
      await checkinService.logAchievement(selectedGoal._id, data);
      toast.success(`${activeWindow} achievement logged!`);
      setSelectedGoal(null);
      await fetchMyGoals();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to log achievement');
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) return (
    <AppLayout>
      <div className="flex items-center justify-center h-full"><LoadingSpinner size="lg" /></div>
    </AppLayout>
  );

  return (
    <AppLayout>
      <PageWrapper>
        <div className="p-6 space-y-5">
          <div>
            <h1 className="page-title">Quarterly Update</h1>
            <p className="text-sm text-gray-500 mt-1">
              {checkInOpen ? `${windowLabel} — log your achievements` : 'No check-in window is currently open'}
            </p>
          </div>

          {!checkInOpen && (
            <EmptyState
              icon="📅"
              title="Check-in window is closed"
              description="Check-in windows open quarterly. Come back when the next window opens."
            />
          )}

          {checkInOpen && approvedGoals.length === 0 && (
            <EmptyState
              icon="🔒"
              title="No approved goals"
              description="Your goals need to be approved by your manager before you can log achievements."
            />
          )}

          {checkInOpen && approvedGoals.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {approvedGoals.map((goal, i) => {
                const achievement = getQuarterAchievement(goal);
                const uomOpt = UOM_OPTIONS.find((u) => u.value === goal.uom);
                const isDone = !!achievement;

                return (
                  <motion.div
                    key={goal._id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.07 }}
                  >
                    <Card
                      hover
                      onClick={() => !isDone && setSelectedGoal(goal)}
                      className={`p-5 cursor-pointer transition-all ${isDone ? 'opacity-80' : 'hover:border-primary'}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <span className="text-xs text-indigo-600 font-medium">{goal.thrustArea}</span>
                          <p className="text-sm font-semibold text-gray-900 mt-0.5 leading-snug">{goal.title}</p>
                          <p className="text-xs text-gray-400 mt-1">{uomOpt?.icon} {uomOpt?.label}</p>
                        </div>
                        {isDone ? (
                          <div className="flex flex-col items-center gap-1">
                            <ProgressRing percent={achievement.progressScore} size={52} color="auto" />
                            <span className="text-xs text-success font-medium flex items-center gap-1">
                              <CheckCircle size={10} /> Done
                            </span>
                          </div>
                        ) : (
                          <div className="w-12 h-12 rounded-full border-2 border-dashed border-gray-200 flex items-center justify-center">
                            <span className="text-xs text-gray-400">Log</span>
                          </div>
                        )}
                      </div>
                      {isDone && (
                        <div className="mt-3 pt-3 border-t border-gray-100 text-xs text-gray-500 flex flex-col gap-1.5">
                          <div>Actual: <strong>{achievement.actual ?? achievement.actualDate}</strong></div>
                          {achievement.managerComment && (
                            <div className="p-2 bg-indigo-50 text-indigo-700 rounded-md border border-indigo-100">
                              <span className="font-semibold block mb-0.5">Manager Note:</span>
                              {achievement.managerComment}
                            </div>
                          )}
                        </div>
                      )}
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </PageWrapper>

      <Modal
        isOpen={!!selectedGoal}
        onClose={() => setSelectedGoal(null)}
        title={`Log ${activeWindow} Achievement`}
        size="md"
      >
        {selectedGoal && (
          <AchievementInput
            goal={selectedGoal}
            onSubmit={handleLogAchievement}
            loading={submitLoading}
          />
        )}
      </Modal>
    </AppLayout>
  );
}
