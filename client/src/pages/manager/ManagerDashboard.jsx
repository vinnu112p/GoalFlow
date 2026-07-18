import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, ClipboardList, CheckSquare, TrendingUp, ArrowRight, AlertCircle } from 'lucide-react';
import { AtRiskView } from '../../components/analytics/AtRiskView';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { StatCard } from '../../components/dashboard/StatCard';
import { QuarterTimeline } from '../../components/dashboard/QuarterTimeline';
import { TeamSummaryBrief } from '../../components/dashboard/TeamSummaryBrief';
import { TeamProgressTable } from '../../components/dashboard/TeamProgressTable';
import { Button } from '../../components/ui/Button';
import { CardSkeleton } from '../../components/ui/LoadingSpinner';
import { goalService } from '../../services/goal.service';
import useGoalStore from '../../store/goalStore';
import useAuthStore from '../../store/authStore';

export default function ManagerDashboard() {
  const { user } = useAuthStore();
  const { cycle } = useGoalStore();
  const [teamData, setTeamData] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    goalService.getTeamGoals()
      .then((res) => setTeamData(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const pendingApprovals = teamData.filter((d) => d.sheet?.sheetStatus === 'submitted').length;
  const approvedCount   = teamData.filter((d) => d.sheet?.sheetStatus === 'approved').length;
  const totalMembers    = teamData.length;
  const completionRate  = totalMembers > 0 ? Math.round((approvedCount / totalMembers) * 100) : 0;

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

          {/* Header */}
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
            <h1 className="page-title">Manager Dashboard</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--color-text-muted)' }}>
              Welcome back, {user?.name?.split(' ')[0]} · {cycle?.name || 'No active cycle'}
            </p>
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Team Members"      value={totalMembers}    icon={Users}        color="primary" index={0} />
            <StatCard label="Pending Approvals" value={pendingApprovals} icon={ClipboardList} color="warning" index={1} />
            <StatCard label="Approved Sheets"   value={approvedCount}   icon={CheckSquare}  color="success" index={2} />
            <StatCard label="Completion Rate"   value={completionRate}  icon={TrendingUp}   color="info"    index={3} suffix="%" />
          </div>

          {/* Timeline */}
          {cycle && <QuarterTimeline cycle={cycle} />}

          {/* AI Team Summary Briefing */}
          {cycle && <TeamSummaryBrief cycleId={cycle._id} />}

          {/* Pending approval alert */}
          {pendingApprovals > 0 && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              className="card p-5 flex items-center justify-between gap-4"
              style={{
                background: 'var(--color-warning-light)',
                border: '1px solid var(--color-warning)22',
              }}
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ background: 'var(--color-warning)' }}>
                  <AlertCircle size={15} className="text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold" style={{ color: 'var(--color-warning)' }}>
                    {pendingApprovals} sheet{pendingApprovals > 1 ? 's' : ''} awaiting your approval
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--color-warning)' }}>
                    Review and approve your team's goal sheets.
                  </p>
                </div>
              </div>
              <Button size="sm" onClick={() => navigate('/manager/approvals')}>
                Review Now <ArrowRight size={12} />
              </Button>
            </motion.div>
          )}

          {/* Team overview */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="section-title">Team Overview</h2>
              <Button variant="ghost" size="sm" onClick={() => navigate('/manager/team-goals')}>
                View all <ArrowRight size={12} />
              </Button>
            </div>
            <div className="card overflow-hidden">
              <TeamProgressTable data={teamData} />
            </div>
          </div>

          {/* Risk Prediction Panel */}
          {cycle && (
            <div>
              <AtRiskView cycleId={cycle._id} />
            </div>
          )}

        </div>
      </PageWrapper>
    </>
  );
}
