import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Download, ChevronDown, FileText, FileSpreadsheet } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AppLayout } from '../../components/layout/AppLayout';
import { Button } from '../../components/ui/Button';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { QoQChart } from '../../components/analytics/QoQChart';
import { ThrustAreaChart } from '../../components/analytics/ThrustAreaChart';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { EmptyState } from '../../components/ui/EmptyState';
import { adminService } from '../../services/admin.service';
import { reportService } from '../../services/report.service';
import { QUARTERS } from '../../utils/constants';

export default function Reports() {
  const [report, setReport] = useState([]);
  const [completion, setCompletion] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [activeTab, setActiveTab] = useState('achievement');
  const [showExportMenu, setShowExportMenu] = useState(false);

  useEffect(() => {
    Promise.all([adminService.getUsers(), reportService.getAchievementReport(), reportService.getCompletionReport()])
      .then(([u, r, c]) => { setUsers(u.data.data); setReport(r.data.data); setCompletion(c.data.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleExport = async (format) => {
    setExporting(format);
    try {
      await reportService.exportReport(format);
      toast.success(`Report downloaded as ${format.toUpperCase()}`);
    } catch (_) {
      toast.error('Export failed');
    } finally {
      setExporting(false);
    }
  };

  // Build QoQ data
  const qoqData = QUARTERS.map((q) => {
    const entry = { name: q };

    const employeeNames = users.filter((user) => user.role === 'employee').map((user) => user.name);
    employeeNames.forEach((name) => {
      const scores = report
        .filter((g) => g.employeeName === name)
        .map((g) => g[`${q.toLowerCase()}Score`])
        .filter((score) => score != null);

      entry[name] = scores.length
        ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
        : 0;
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
        <div className="p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="page-title">Reports</h1>
              <p className="text-sm text-gray-500 mt-1">Achievement and completion analytics</p>
            </div>
            <div className="relative">
              <Button onClick={() => setShowExportMenu(!showExportMenu)} loading={!!exporting} variant="secondary">
                <Download size={16} /> {exporting ? `Exporting ${exporting.toUpperCase()}...` : 'Export'}
                {!exporting && <ChevronDown size={14} className={`transition-transform ${showExportMenu ? 'rotate-180' : ''}`} />}
              </Button>
              
              {showExportMenu && (
                <div className="absolute right-0 mt-2 w-44 card py-1.5 z-20 shadow-xl overflow-hidden">
                  <button
                    onClick={() => { setShowExportMenu(false); handleExport('csv'); }}
                    className="w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 transition-colors hover:opacity-70"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    <FileText size={15} style={{ color: 'var(--color-text-muted)' }} /> Download CSV
                  </button>
                  <button
                    onClick={() => { setShowExportMenu(false); handleExport('xlsx'); }}
                    className="w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 transition-colors hover:opacity-70"
                    style={{ color: 'var(--color-text-primary)' }}
                  >
                    <FileSpreadsheet size={15} style={{ color: 'var(--color-text-muted)' }} /> Download Excel
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 bg-gray-100 rounded-lg p-1 w-fit">
            {['achievement', 'completion', 'charts'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-all ${activeTab === tab ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Achievement Report */}
          {activeTab === 'achievement' && (
            report.length === 0 ? (
              <EmptyState icon="📊" title="No data yet" description="Approved goals with check-ins will appear here." />
            ) : (
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-x-auto">
                <table className="w-full text-sm min-w-[900px]">
                  <thead className="bg-gray-50 border-b border-gray-100">
                    <tr>
                      {['Employee', 'Dept', 'Thrust Area', 'Goal', 'UoM', 'Target', 'Q1', 'Q2', 'Q3', 'Q4', 'Wt%'].map((h) => (
                        <th key={h} className="text-left py-3 px-3 text-xs font-semibold text-gray-500 uppercase whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {report.map((row, i) => (
                      <motion.tr
                        key={i}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.02 }}
                        className="border-t border-gray-50 hover:bg-gray-50/50"
                      >
                        <td className="py-2.5 px-3 font-medium text-gray-800 text-xs whitespace-nowrap">{row.employeeName}</td>
                        <td className="py-2.5 px-3 text-gray-500 text-xs">{row.department}</td>
                        <td className="py-2.5 px-3 text-gray-500 text-xs">{row.thrustArea}</td>
                        <td className="py-2.5 px-3 text-gray-700 text-xs max-w-[180px] truncate">{row.title}</td>
                        <td className="py-2.5 px-3 text-gray-500 text-xs">{row.uom}</td>
                        <td className="py-2.5 px-3 text-gray-700 text-xs">{row.target ?? '—'}</td>
                        {QUARTERS.map((q) => {
                          const score = row[`${q.toLowerCase()}Score`];
                          return (
                            <td key={q} className="py-2.5 px-3 text-xs">
                              {score != null ? (
                                <span className={`font-bold ${score >= 80 ? 'text-success' : score >= 50 ? 'text-warning' : 'text-danger'}`}>
                                  {score}%
                                </span>
                              ) : <span className="text-gray-300">—</span>}
                            </td>
                          );
                        })}
                        <td className="py-2.5 px-3 text-xs font-medium text-primary">{row.weightage}%</td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}

          {/* Completion Report */}
          {activeTab === 'completion' && (
            completion.length === 0 ? (
              <EmptyState icon="📋" title="No completion data" />
            ) : (
              <div className="space-y-3">
                {completion.map(({ employee, goalCount, completion: comp }, i) => (
                  <motion.div
                    key={employee._id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="bg-white rounded-xl border border-gray-100 shadow-sm p-5"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold">
                          {employee.name?.[0]}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 text-sm">{employee.name}</p>
                          <p className="text-xs text-gray-400">{employee.department} · {goalCount} goals</p>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-4 gap-3">
                      {QUARTERS.map((q) => (
                        <div key={q}>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-gray-500">{q}</span>
                            <span className="font-medium text-gray-700">{comp[q]}%</span>
                          </div>
                          <ProgressBar value={comp[q]} max={100} color={comp[q] >= 80 ? 'success' : comp[q] >= 50 ? 'warning' : 'danger'} />
                        </div>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>
            )
          )}

          {/* Charts */}
          {activeTab === 'charts' && (
            <div className="grid lg:grid-cols-2 gap-5">
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                <h3 className="section-title mb-4">Quarter-on-Quarter Progress</h3>
                <QoQChart data={qoqData} />
              </div>
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                <h3 className="section-title mb-4">Goals by Thrust Area</h3>
                <ThrustAreaChart goals={report} />
              </div>
            </div>
          )}
        </div>
      </PageWrapper>
    </AppLayout>
  );
}
