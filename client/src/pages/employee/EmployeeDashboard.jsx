import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Target, CheckSquare, Clock, TrendingUp } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AppLayout } from '../../components/layout/AppLayout';
import { StatCard } from '../../components/dashboard/StatCard';
import { QuarterTimeline } from '../../components/dashboard/QuarterTimeline';
import { WeightageBar } from '../../components/ui/WeightageBar';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { GoalCard } from '../../components/goals/GoalCard';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import useGoals from '../../hooks/useGoals';
import useAuthStore from '../../store/authStore';
import useCheckInWindow from '../../hooks/useCheckInWindow';

export default function EmployeeDashboard() {
  const { user } = useAuthStore();
  const { goals, sheet, cycle, loading, totalWeightage, fetchMyGoals } = useGoals();
  const { windowLabel, goalSettingOpen, checkInOpen, activeWindow } = useCheckInWindow(cycle);
  const navigate = useNavigate();

  useEffect(() => { fetchMyGoals(); }, [fetchMyGoals]);

  const approvedGoals = goals.filter((g) => g.status === 'approved');
  const avgScore = (() => {
    const scores = approvedGoals.flatMap((g) => g.achievements?.map((a) => a.progressScore) || []);
    return scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  })();

  if (loading) return (
    <AppLayout>
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner size="lg" />
      </div>
    </AppLayout>
  );

  return (
    <AppLayout>
      <PageWrapper>
        <div className="p-6 space-y-6">
          {/* Welcome */}
          <div>
            <h1 className="page-title">Welcome back, {user?.name?.split(' ')[0]} 👋</h1>
            <p className="text-sm text-gray-500 mt-1">
              {cycle ? `${cycle.name} · ${activeWindow ? windowLabel : 'No active window'}` : 'No active cycle'}
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Goals"      value={goals.length}    icon={Target}     color="primary" index={0} />
            <StatCard label="Approved Goals"   value={approvedGoals.length} icon={CheckSquare} color="success" index={1} />
            <StatCard label="Avg Progress"     value={avgScore}        icon={TrendingUp} color="info"    index={2} />
            <StatCard label="Weightage Used"   value={totalWeightage}  icon={Clock}      color={totalWeightage === 100 ? 'success' : 'warning'} index={3} />
          </div>

          {/* Timeline */}
          {cycle && <QuarterTimeline cycle={cycle} />}

          {/* Weightage bar */}
          {goals.length > 0 && <WeightageBar total={totalWeightage} />}

          {/* CTA banners */}
          {goalSettingOpen && sheet?.sheetStatus === 'draft' && (
            <div className="bg-primary-light border border-indigo-200 rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="font-semibold text-primary">Goal Setting Window is Open</p>
                <p className="text-sm text-indigo-600 mt-0.5">Add your goals and submit for manager approval.</p>
              </div>
              <Button onClick={() => navigate('/employee/goals')}>Manage Goals</Button>
            </div>
          )}

          {checkInOpen && approvedGoals.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="font-semibold text-blue-700">{activeWindow} Check-in Window is Open</p>
                <p className="text-sm text-blue-600 mt-0.5">Log your quarterly achievements before the window closes.</p>
              </div>
              <Button onClick={() => navigate('/employee/quarterly-update')} variant="secondary">
                Log Achievements
              </Button>
            </div>
          )}

          {/* Recent goals */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="section-title">My Goals</h2>
              <Button variant="ghost" size="sm" onClick={() => navigate('/employee/goals')}>View all</Button>
            </div>
            {goals.length === 0 ? (
              <EmptyState
                icon="🎯"
                title="No goals yet"
                description="Start by adding your goals for this cycle."
                action={goalSettingOpen && <Button onClick={() => navigate('/employee/goals/create')}>Add First Goal</Button>}
              />
            ) : (
              <div className="space-y-3">
                {goals.slice(0, 3).map((g, i) => (
                  <GoalCard key={g._id} goal={g} index={i} />
                ))}
              </div>
            )}
          </div>
        </div>
      </PageWrapper>
    </AppLayout>
  );
}
