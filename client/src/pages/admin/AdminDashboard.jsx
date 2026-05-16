import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, Target, BarChart3, Shield, ArrowRight, Zap, Settings, Share2, Calendar } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AppLayout } from '../../components/layout/AppLayout';
import { StatCard } from '../../components/dashboard/StatCard';
import { QuarterTimeline } from '../../components/dashboard/QuarterTimeline';
import { ThrustAreaChart } from '../../components/analytics/ThrustAreaChart';
import { QoQChart } from '../../components/analytics/QoQChart';
import { Button } from '../../components/ui/Button';
import { CardSkeleton } from '../../components/ui/LoadingSpinner';
import { adminService } from '../../services/admin.service';
import { reportService } from '../../services/report.service';
import useGoalStore from '../../store/goalStore';

const QUICK_ACTIONS = [
  { label: 'Manage Cycles',     path: '/admin/cycles',       icon: Calendar, color: '#4A7BFF' },
  { label: 'Manage Users',      path: '/admin/users',        icon: Users,    color: '#A855F7' },
  { label: 'Shared Goals',      path: '/admin/shared-goals', icon: Share2,   color: '#06B6D4' },
  { label: 'View Reports',      path: '/admin/reports',      icon: BarChart3,color: '#FF8A5B' },
];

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
      <div className="p-6 space-y-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <CardSkeleton key={i} />)}
        </div>
      </div>
    </AppLayout>
  );

  return (
    <AppLayout>
      <PageWrapper>
        <div className="p-6 space-y-6">

          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="flex items-center justify-between"
          >
            <div>
              <h1 className="page-title">Admin Dashboard</h1>
              <p className="text-sm mt-1" style={{ color: 'var(--color-text-muted)' }}>
                {cycle?.name || 'No active cycle'} · Full platform overview
              </p>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl"
              style={{
                background: 'linear-gradient(135deg, rgba(168,85,247,0.12) 0%, rgba(6,182,212,0.12) 100%)',
                border: '1px solid rgba(168,85,247,0.2)',
              }}>
              <Zap size={13} style={{ color: '#A855F7' }} />
              <span className="text-xs font-semibold" style={{ color: '#A855F7' }}>Admin Access</span>
            </div>
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Employees" value={employees.length} icon={Users}    color="primary" index={0} />
            <StatCard label="Managers"         value={managers.length}  icon={Users}    color="info"    index={1} />
            <StatCard label="Total Goals"      value={goals.length}     icon={Target}   color="success" index={2} />
            <StatCard label="Approved Goals"   value={goals.filter((g) => g.status === 'approved').length} icon={Shield} color="warning" index={3} />
          </div>

          {/* Timeline */}
          {cycle && <QuarterTimeline cycle={cycle} />}

          {/* Quick actions */}
          <div>
            <h2 className="section-title mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {QUICK_ACTIONS.map((a, i) => (
                <motion.button
                  key={a.path}
                  onClick={() => navigate(a.path)}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.3 }}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.98 }}
                  className="card p-5 text-left group transition-all duration-200"
                  style={{ cursor: 'pointer' }}
                >
                  <div className="w-10 h-10 rounded-2xl flex items-center justify-center mb-3"
                    style={{ background: a.color + '18' }}>
                    <a.icon size={18} style={{ color: a.color }} />
                  </div>
                  <p className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                    {a.label}
                  </p>
                  <div className="flex items-center gap-1 mt-1">
                    <span className="text-xs" style={{ color: a.color }}>Open</span>
                    <ArrowRight size={10} style={{ color: a.color }} />
                  </div>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Charts */}
          <div className="grid lg:grid-cols-2 gap-5">
            <div className="card p-5">
              <h3 className="section-title mb-5">Goals by Thrust Area</h3>
              <ThrustAreaChart goals={goals} />
            </div>
            <div className="card p-5">
              <h3 className="section-title mb-5">Quarter-on-Quarter Progress</h3>
              <QoQChart data={qoqData} />
            </div>
          </div>

        </div>
      </PageWrapper>
    </AppLayout>
  );
}
