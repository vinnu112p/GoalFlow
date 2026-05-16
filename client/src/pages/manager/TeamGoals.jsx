import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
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
  const [selected, setSelected] = useState(null);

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
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {teamData.map(({ employee, goals, sheet }, i) => {
                const scores = goals.flatMap((g) => g.achievements?.map((a) => a.progressScore) || []);
                const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

                return (
                  <motion.div
                    key={employee._id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.07 }}
                    className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => setSelected(selected === employee._id ? null : employee._id)}
                  >
                    <div className="flex items-center justify-between mb-3">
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

                    {/* Expanded goals */}
                    {selected === employee._id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mt-4 pt-4 border-t border-gray-100 space-y-2"
                      >
                        {goals.map((g) => {
                          const uomOpt = UOM_OPTIONS.find((u) => u.value === g.uom);
                          const latestScore = g.achievements?.slice(-1)[0]?.progressScore;
                          return (
                            <div key={g._id} className="flex items-center justify-between text-xs">
                              <div className="flex-1 min-w-0">
                                <p className="font-medium text-gray-700 truncate">{g.title}</p>
                                <p className="text-gray-400">{uomOpt?.icon} {g.weightage}%</p>
                              </div>
                              {latestScore != null && (
                                <span className={`font-bold ml-2 ${latestScore >= 80 ? 'text-success' : latestScore >= 50 ? 'text-warning' : 'text-danger'}`}>
                                  {latestScore}%
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </motion.div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </PageWrapper>
    </AppLayout>
  );
}
