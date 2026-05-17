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

  const getLatestScore = (goal) => {
    if (!goal.achievements?.length) return null;
    return [...goal.achievements]
      .sort((a, b) => {
        const order = { Q4: 4, Q3: 3, Q2: 2, Q1: 1 };
        return (order[b.quarter] || 0) - (order[a.quarter] || 0);
      })[0]?.progressScore ?? null;
  };

  const handleLogAchievement = async (data) => {
    setSubmitLoading(true);
    try {
      await checkinService.logAchievement(selectedGoal._id, data);
      toast.success(activeWindow + ' achievement logged!');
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
              {checkInOpen ? `${windowLabel} is open. Select a goal card to log an achievement.` : 'No active check-in window right now.'}
            </p>
          </div>

          {approvedGoals.length === 0 ? (
            <EmptyState
              icon="📝"
              title="No locked goals yet"
              description="Once your goals are approved and locked, they will appear here for quarterly updates."
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {approvedGoals.map((goal, index) => {
                const currentAchievement = getQuarterAchievement(goal);
                const latestScore = getLatestScore(goal);

                return (
                  <motion.div
                    key={goal._id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                  >
                    <Card className={`h-full ${checkInOpen ? 'cursor-pointer hover:shadow-lg transition-shadow' : 'opacity-90'}`}>
                      <CardBody className="p-4 space-y-4" onClick={checkInOpen ? () => setSelectedGoal(goal) : undefined}>
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-xs font-semibold uppercase tracking-wide text-primary">{goal.thrustArea}</p>
                            <h3 className="mt-1 text-sm font-semibold text-gray-900 line-clamp-2">{goal.title}</h3>
                            <p className="mt-1 text-xs text-gray-500">
                              {goal.weightage}% weightage
                              {goal.target != null && <span className="ml-2">Target: {goal.target}</span>}
                            </p>
                          </div>
                          <div className="shrink-0">
                            {latestScore !== null ? (
                              <ProgressRing percent={latestScore} size={42} color="auto" />
                            ) : (
                              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-xs text-gray-400">—</span>
                            )}
                          </div>
                        </div>

                        <div className="rounded-xl border border-gray-100 bg-gray-50 p-3 text-xs text-gray-600">
                          {currentAchievement ? (
                            <div className="flex items-center justify-between gap-3">
                              <span className="inline-flex items-center gap-1.5 font-medium text-gray-700">
                                <CheckCircle size={12} className="text-success" />
                                {activeWindow} achievement logged
                              </span>
                              <span className="font-semibold text-gray-900">{currentAchievement.progressScore}%</span>
                            </div>
                          ) : (
                            <p>No {activeWindow || 'current'} achievement logged yet.</p>
                          )}
                        </div>

                        <div className="flex items-center justify-end">
                          <button
                            type="button"
                            disabled={!checkInOpen}
                            onClick={() => setSelectedGoal(goal)}
                            className={`text-xs font-medium px-3 py-2 rounded-lg transition-colors ${checkInOpen ? 'bg-primary text-white hover:opacity-90' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                          >
                            {checkInOpen ? 'Log Achievement' : 'Window Closed'}
                          </button>
                        </div>
                      </CardBody>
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
        title={"Log " + activeWindow + " Achievement"}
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
