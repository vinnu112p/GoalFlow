import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { X, ChevronRight, Layers3 } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { AppLayout } from '../../components/layout/AppLayout';
import { StatusBadge } from '../../components/ui/Badge';
import { ProgressRing } from '../../components/ui/ProgressRing';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { goalService } from '../../services/goal.service';
import { UOM_OPTIONS } from '../../utils/constants';

export default function TeamGoals() {
  const [teamData, setTeamData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);

  const selectedTeamMember = teamData.find((member) => member.employee._id === selectedEmployeeId) || null;
  const selectedAvg = selectedTeamMember
    ? (() => {
        const scores = selectedTeamMember.goals.flatMap((goal) => goal.achievements?.map((achievement) => achievement.progressScore) || []);
        return scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
      })()
    : 0;

  useEffect(() => {
    goalService.getTeamGoals()
      .then((r) => setTeamData(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <AppLayout>
      <div className="flex items-center justify-center h-full"><LoadingSpinner size="lg" /></div>
    </AppLayout>
  );

  return (
    <AppLayout>
      <PageWrapper>
        <div className="p-6 space-y-5">
          <h1 className="page-title">Team Goals</h1>

          {teamData.length === 0 ? (
            <EmptyState icon="👥" title="No team members found" description="Employees assigned to you will appear here." />
          ) : (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 items-start">
              {teamData.map(({ employee, goals, sheet }, i) => {
                const scores = goals.flatMap((g) => g.achievements?.map((a) => a.progressScore) || []);
                const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
                const isOpen = selectedEmployeeId === employee._id;

                return (
                  <motion.div
                    key={employee._id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.07 }}
                    className={`bg-white rounded-xl border shadow-sm p-5 transition-all hover:shadow-md cursor-pointer ${isOpen ? 'border-primary/30 ring-2 ring-primary/10' : 'border-gray-100'}`}
                    onClick={() => setSelectedEmployeeId((current) => (current === employee._id ? null : employee._id))}
                  >
                    <div className="w-full text-left flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-white font-bold text-sm">
                          {employee.name?.[0]}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900 text-sm">{employee.name}</p>
                          <p className="text-xs text-gray-400">{employee.department}</p>
                        </div>
                      </div>
                      <ProgressRing percent={avg} size={48} color="auto" />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">{goals.length} goals</span>
                      <StatusBadge status={sheet?.sheetStatus || 'draft'} />
                    </div>

                    <div className="mt-4 flex items-center justify-between text-xs text-primary font-medium">
                      <span>{isOpen ? 'Viewing details' : 'Open detailed view'}</span>
                      <ChevronRight size={14} className={isOpen ? 'rotate-90 transition-transform' : 'transition-transform'} />
                    </div>
                  </motion.div>
                );
              })}
              </div>

              {selectedTeamMember && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="w-full bg-white rounded-2xl border border-gray-100 shadow-sm p-6 overflow-hidden"
                >
                  <div className="flex items-start justify-between gap-4 mb-5">
                    <div>
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-full bg-primary flex items-center justify-center text-white font-bold">
                          {selectedTeamMember.employee.name?.[0]}
                        </div>
                        <div>
                          <h2 className="text-xl font-semibold text-gray-900">{selectedTeamMember.employee.name}</h2>
                          <p className="text-sm text-gray-500">{selectedTeamMember.employee.department}</p>
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedEmployeeId(null)}
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-gray-500 hover:bg-gray-100 transition-colors"
                      aria-label="Close detailed team goal view"
                    >
                      <X size={16} />
                    </button>
                  </div>

                  <div className="grid gap-4 grid-cols-1 2xl:grid-cols-[minmax(0,1.4fr)_320px]">
                    <div className="min-w-0 rounded-2xl border border-gray-100 p-4 bg-gray-50">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <p className="text-sm font-semibold text-gray-900">Goals</p>
                          <p className="text-xs text-gray-500">Detailed list for the selected employee</p>
                        </div>
                        <StatusBadge status={selectedTeamMember.sheet?.sheetStatus || 'draft'} />
                      </div>

                      <div className="space-y-3">
                        {selectedTeamMember.goals.map((g) => {
                          const uomOpt = UOM_OPTIONS.find((u) => u.value === g.uom);
                          const latestScore = g.achievements?.slice(-1)[0]?.progressScore;
                          return (
                            <div key={g._id} className="rounded-xl bg-white border border-gray-100 p-3.5 flex items-start justify-between gap-3">
                              <div className="min-w-0 flex-1">
                                <p className="font-medium text-gray-800 truncate">{g.title}</p>
                                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                                  <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2 py-1">{uomOpt?.icon} {g.uom}</span>
                                  <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-1 text-primary">Weightage {g.weightage}%</span>
                                  {g.isShared && <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-emerald-600">Shared goal</span>}
                                </div>
                              </div>
                              {latestScore != null && (
                                <div className={`font-bold text-sm ${latestScore >= 80 ? 'text-success' : latestScore >= 50 ? 'text-warning' : 'text-danger'}`}>
                                  {latestScore}%
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="min-w-0 rounded-2xl border border-gray-100 p-4 bg-white">
                      <p className="text-sm font-semibold text-gray-900 mb-3">Summary</p>
                      <div className="space-y-3 text-sm">
                        <div className="flex items-center justify-between rounded-xl bg-gray-50 px-3 py-2">
                          <span className="text-gray-500">Total goals</span>
                          <span className="font-semibold text-gray-900 truncate ml-3">{selectedTeamMember.goals.length}</span>
                        </div>
                        <div className="flex items-center justify-between rounded-xl bg-gray-50 px-3 py-2">
                          <span className="text-gray-500">Sheet status</span>
                          <span className="font-semibold text-gray-900 capitalize truncate ml-3">{selectedTeamMember.sheet?.sheetStatus || 'draft'}</span>
                        </div>
                        <div className="flex items-center justify-between rounded-xl bg-gray-50 px-3 py-2">
                          <span className="text-gray-500">Average progress</span>
                          <span className="font-semibold text-gray-900 truncate ml-3">{selectedAvg}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </div>
      </PageWrapper>
    </AppLayout>
  );
}
