import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { analyticsService } from '../../services/analytics.service';
import { HeatmapCalendar } from '../../components/analytics/HeatmapCalendar';
import { CycleHistoryChart } from '../../components/analytics/CycleHistoryChart';
import { Target, CheckSquare, TrendingUp, Layers, ArrowRight, Bell } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { StatCard } from '../../components/dashboard/StatCard';
import { QuarterTimeline } from '../../components/dashboard/QuarterTimeline';
import { WeightageBar } from '../../components/ui/WeightageBar';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { GoalCard } from '../../components/goals/GoalCard';
import { CardSkeleton } from '../../components/ui/LoadingSpinner';
import useGoals from '../../hooks/useGoals';
import useAuthStore from '../../store/authStore';
import useCheckInWindow from '../../hooks/useCheckInWindow';
import CompletionCertificate from '../../components/dashboard/CompletionCertificate';

export default function EmployeeDashboard() {
  const { user } = useAuthStore();
  const { goals, sheet, cycle, loading, totalWeightage, fetchMyGoals } = useGoals();
  const { windowLabel, goalSettingOpen, checkInOpen, activeWindow } = useCheckInWindow(cycle);
  const navigate = useNavigate();

  const [cycleHistory, setCycleHistory] = useState([]);
  const [checkinActivity, setCheckinActivity] = useState([]);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);

  useEffect(() => { fetchMyGoals(); }, [fetchMyGoals]);

  useEffect(() => {
    if (user?._id) {
      Promise.all([
        analyticsService.getCycleHistory(user._id),
        analyticsService.getCheckinActivity(user._id)
      ])
        .then(([historyRes, activityRes]) => {
          if (historyRes.data?.success) setCycleHistory(historyRes.data.data);
          if (activityRes.data?.success) setCheckinActivity(activityRes.data.data);
        })
        .catch((err) => console.error('Error loading analytics:', err))
        .finally(() => setAnalyticsLoading(false));
    }
  }, [user?._id]);

  const approvedGoals = goals.filter((g) => g.status === 'approved');
  const avgScore = (() => {
    const scores = approvedGoals.flatMap((g) => g.achievements?.map((a) => a.progressScore) || []);
    return scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  })();

  // Certificate eligibility (Q4)
  const q4Scores = goals
    .map((g) => g.achievements?.find((a) => a.quarter === 'Q4')?.progressScore)
    .filter((s) => s !== null && s !== undefined);

  const avgQ4Score = q4Scores.length > 0 ? Math.round(q4Scores.reduce((a, b) => a + b, 0) / q4Scores.length) : 0;
  const isEligibleForCertificate = q4Scores.length === goals.length && avgQ4Score >= 90;

  const firstName = user?.name?.split(' ')[0];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  if (loading) return (
    <>
      <div className="p-6 space-y-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <CardSkeleton key={i} />)}
        </div>
      </div>
    </>
  );

  return (
    <>
      <PageWrapper>
        <div className="p-6 space-y-6">

          {/* Welcome header */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="flex items-start justify-between"
          >
            <div>
              <h1 className="page-title">{greeting}, {firstName}</h1>
              <p className="text-sm mt-1" style={{ color: 'var(--color-text-muted)' }}>
                {cycle ? `${cycle.name} · ${activeWindow ? windowLabel : 'No active window'}` : 'No active cycle configured'}
              </p>
            </div>
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, var(--color-primary) 0%, #06B6D4 100%)' }}>
              <span className="text-white text-sm font-bold">
                {user?.name?.split(' ').map(w => w[0]).join('').slice(0,2)}
              </span>
            </div>
          </motion.div>

          {/* Certificate CTA */}
          {isEligibleForCertificate && (
            <div className="mt-3">
              <CompletionCertificate employee={user} cycleName={cycle?.name} avgScore={avgQ4Score} goals={goals} />
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Goals"    value={goals.length}         icon={Target}     color="primary" index={0} />
            <StatCard label="Approved"       value={approvedGoals.length} icon={CheckSquare} color="success" index={1} />
            <StatCard label="Avg Progress"   value={avgScore}             icon={TrendingUp} color="info"    index={2} suffix="%" />
            <StatCard label="Weightage Used" value={totalWeightage}       icon={Layers}     color={totalWeightage === 100 ? 'success' : 'warning'} index={3} suffix="%" />
          </div>

          {/* Timeline */}
          {cycle && <QuarterTimeline cycle={cycle} />}

          {/* Weightage bar */}
          {goals.length > 0 && <WeightageBar total={totalWeightage} />}

          {/* Benchmark removed */}

          {/* CTA banners */}
          {goalSettingOpen && sheet?.sheetStatus === 'draft' && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="card p-5 flex items-center justify-between gap-4"
              style={{
                background: 'var(--color-primary-light)',
                border: '1px solid var(--color-primary)22',
              }}
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ background: 'var(--color-primary)' }}>
                  <Bell size={15} className="text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold" style={{ color: 'var(--color-primary)' }}>
                    Goal Setting Window is Open
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--color-primary)' }}>
                    Add your goals and submit for manager approval.
                  </p>
                </div>
              </div>
              <Button size="sm" onClick={() => navigate('/employee/goals')}>
                Manage Goals <ArrowRight size={12} />
              </Button>
            </motion.div>
          )}

          {checkInOpen && approvedGoals.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="card p-5 flex items-center justify-between gap-4"
              style={{
                background: 'var(--color-success-light)',
                border: '1px solid var(--color-success)22',
              }}
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ background: 'var(--color-success)' }}>
                  <TrendingUp size={15} className="text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold" style={{ color: 'var(--color-success)' }}>
                    {activeWindow} Check-in Window is Open
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--color-success)' }}>
                    Log your quarterly achievements before the window closes.
                  </p>
                </div>
              </div>
              <Button variant="secondary" size="sm" onClick={() => navigate('/employee/quarterly-update')}>
                Log Achievements <ArrowRight size={12} />
              </Button>
            </motion.div>
          )}

          {/* Recent goals */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="section-title">Recent Goals</h2>
              <Button variant="ghost" size="sm" onClick={() => navigate('/employee/goals')}>
                View all <ArrowRight size={12} />
              </Button>
            </div>

            {goals.length === 0 ? (
              <EmptyState
                icon={<Target size={24} />}
                title="No goals yet"
                description="Start by adding your goals for this cycle."
                action={goalSettingOpen && (
                  <Button onClick={() => navigate('/employee/goals')}>
                    Add First Goal
                  </Button>
                )}
              />
            ) : (
              <div className="space-y-3">
                {goals.slice(0, 3).map((g, i) => (
                  <GoalCard key={g._id} goal={g} index={i} />
                ))}
              </div>
            )}
          </div>

          {/* Performance Analytics & Activity */}
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <HeatmapCalendar data={checkinActivity} />
            </div>
            <div>
              <div className="card p-5 space-y-4">
                <div className="border-b border-gray-100 dark:border-gray-800 pb-3">
                  <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">Cycle History</h3>
                  <p className="text-[11px] text-gray-400">Chronological cycle-on-cycle completion performance</p>
                </div>
                <CycleHistoryChart data={cycleHistory} />
              </div>
            </div>
          </div>

        </div>
      </PageWrapper>
    </>
  );
}
