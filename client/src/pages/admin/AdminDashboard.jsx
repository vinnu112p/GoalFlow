import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Target, BarChart3, Shield } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AppLayout } from '../../components/layout/AppLayout';
import { StatCard } from '../../components/dashboard/StatCard';
import { QuarterTimeline } from '../../components/dashboard/QuarterTimeline';
import { ThrustAreaChart } from '../../components/analytics/ThrustAreaChart';
import { QoQChart } from '../../components/analytics/QoQChart';
import { Button } from '../../components/ui/Button';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { adminService } from '../../services/admin.service';
import { reportService } from '../../services/report.service';
import useGoalStore from '../../store/goalStore';

export default function AdminDashboard() {
  const { cycle } = useGoalStore();
  const [users, setUsers] = useState([]);
  const [report, setReport] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([adminService.getUsers(), reportService.getAchievementReport()])
      .then(([uRes, rRes]) => {
        setUsers(uRes.data.data);
        setReport(rRes.data.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const employees = users.filter((u) => u.role === 'employee');
  const managers  = users.filter((u) => u.role === 'manager');
  const goals     = report;

  // Build QoQ chart data
  const qoqData = ['Q1', 'Q2', 'Q3', 'Q4'].map((q) => {
    const entry = { name: q };
    const byEmp = {};
    goals.forEach((g) => {
      const score = g[`${q.toLowerCase()}Score`];
      if (score != null) {
        if (!byEmp[g.employeeName]) byEmp[g.employeeName] = [];
        byEmp[g.employeeName].push(score);
      }
    });
    Object.entries(byEmp).forEach(([name, scores]) => {
      entry[name] = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    });
    return entry;
  });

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
            <h1 className="page-title">Admin Dashboard</h1>
            <p className="text-sm text-gray-500 mt-1">{cycle?.name || 'No active cycle'}</p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Employees" value={employees.length} icon={Users}    color="primary" index={0} />
            <StatCard label="Managers"         value={managers.length}  icon={Users}    color="info"    index={1} />
            <StatCard label="Total Goals"      value={goals.length}     icon={Target}   color="success" index={2} />
            <StatCard label="Approved Goals"   value={goals.filter((g) => g.status === 'approved').length} icon={Shield} color="warning" index={3} />
          </div>

          {cycle && <QuarterTimeline cycle={cycle} />}

          {/* Quick actions */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Manage Cycles',  path: '/admin/cycles',       icon: '📅' },
              { label: 'Manage Users',   path: '/admin/users',        icon: '👥' },
              { label: 'Push Shared Goals', path: '/admin/shared-goals', icon: '🔗' },
              { label: 'View Reports',   path: '/admin/reports',      icon: '📊' },
            ].map((a) => (
              <button
                key={a.path}
                onClick={() => navigate(a.path)}
                className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 text-left hover:shadow-md hover:border-primary/30 transition-all"
              >
                <span className="text-2xl">{a.icon}</span>
                <p className="text-sm font-semibold text-gray-800 mt-2">{a.label}</p>
              </button>
            ))}
          </div>

          {/* Charts */}
          <div className="grid lg:grid-cols-2 gap-5">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <h3 className="section-title mb-4">Goals by Thrust Area</h3>
              <ThrustAreaChart goals={goals} />
            </div>
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <h3 className="section-title mb-4">Quarter-on-Quarter Progress</h3>
              <QoQChart data={qoqData} />
            </div>
          </div>
        </div>
      </PageWrapper>
    </AppLayout>
  );
}
