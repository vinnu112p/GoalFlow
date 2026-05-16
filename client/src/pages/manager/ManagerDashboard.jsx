import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, ClipboardList, CheckSquare, TrendingUp } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AppLayout } from '../../components/layout/AppLayout';
import { StatCard } from '../../components/dashboard/StatCard';
import { QuarterTimeline } from '../../components/dashboard/QuarterTimeline';
import { TeamProgressTable } from '../../components/dashboard/TeamProgressTable';
import { Button } from '../../components/ui/Button';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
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
    const load = async () => {
      try {
        const res = await goalService.getTeamGoals();
        setTeamData(res.data.data);
      } catch (_) {}
      finally { setLoading(false); }
    };
    load();
  }, []);

  const pendingApprovals = teamData.filter((d) => d.sheet?.sheetStatus === 'submitted').length;
  const approvedCount   = teamData.filter((d) => d.sheet?.sheetStatus === 'approved').length;
  const totalMembers    = teamData.length;

  if (loading) return (
    <AppLayout>
      <div className="flex items-center justify-center h-full"><LoadingSpinner size="lg" /></div>
    </AppLayout>
  );

  return (
    <AppLayout>
      <PageWrapper>
        <div className="p-6 space-y-6">
          <div>
            <h1 className="page-title">Manager Dashboard</h1>
            <p className="text-sm text-gray-500 mt-1">Welcome back, {user?.name?.split(' ')[0]}</p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Team Members"      value={totalMembers}    icon={Users}        color="primary" index={0} />
            <StatCard label="Pending Approvals" value={pendingApprovals} icon={ClipboardList} color="warning" index={1} />
            <StatCard label="Approved Sheets"   value={approvedCount}   icon={CheckSquare}  color="success" index={2} />
            <StatCard label="Completion Rate"   value={totalMembers > 0 ? Math.round((approvedCount / totalMembers) * 100) : 0} icon={TrendingUp} color="info" index={3} />
          </div>

          {cycle && <QuarterTimeline cycle={cycle} />}

          {pendingApprovals > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="font-semibold text-amber-800">{pendingApprovals} sheet{pendingApprovals > 1 ? 's' : ''} awaiting your approval</p>
                <p className="text-sm text-amber-700 mt-0.5">Review and approve your team's goal sheets.</p>
              </div>
              <Button onClick={() => navigate('/manager/approvals')}>Review Now</Button>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="section-title">Team Overview</h2>
              <Button variant="ghost" size="sm" onClick={() => navigate('/manager/team-goals')}>View all</Button>
            </div>
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <TeamProgressTable data={teamData} />
            </div>
          </div>
        </div>
      </PageWrapper>
    </AppLayout>
  );
}
