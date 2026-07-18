import { motion } from 'framer-motion';
import { StatusBadge } from '../ui/Badge';

const getScoreColor = (score) => {
  if (score >= 80) return 'var(--color-success)';
  if (score >= 50) return 'var(--color-warning)';
  return 'var(--color-danger)';
};

export const TeamProgressTable = ({ data = [] }) => {
  if (!data.length) return (
    <div className="py-10 text-center text-sm" style={{ color: 'var(--color-text-muted)' }}>
      No team data available
    </div>
  );

  return (
    <div className="overflow-x-auto">
      <table className="table-modern">
        <thead>
          <tr>
            <th>Employee</th>
            <th>Goals</th>
            <th>Status</th>
            <th>Avg Score</th>
          </tr>
        </thead>
        <tbody>
          {data.map(({ employee, goals, sheet }, i) => {
            const scores = goals.flatMap((g) => g.achievements?.map((a) => a.progressScore) || []);
            const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
            const initials = employee.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

            return (
              <motion.tr
                key={employee._id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05, duration: 0.25 }}
              >
                <td>
                  <div className="flex items-center gap-3">
                    {employee?.profilePicture ? (
                      <img
                        src={employee.profilePicture}
                        alt={employee.name}
                        className="w-8 h-8 rounded-full object-cover flex-shrink-0 border border-gray-100 dark:border-gray-800 shadow-sm"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 shadow-sm"
                        style={{ background: 'linear-gradient(135deg, var(--color-primary) 0%, #06B6D4 100%)' }}>
                        {initials}
                      </div>
                    )}
                    <div>
                      <p className="font-semibold text-sm" style={{ color: 'var(--color-text-primary)' }}>
                        {employee.name}
                      </p>
                      <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                        {employee.department}
                      </p>
                    </div>
                  </div>
                </td>
                <td>
                  <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                    {goals.length}
                  </span>
                </td>
                <td>
                  <StatusBadge status={sheet?.sheetStatus || 'draft'} />
                </td>
                <td>
                  {avgScore !== null ? (
                    <div className="flex items-center gap-3">
                      {/* Mini progress bar */}
                      <div className="flex-1 max-w-[80px] h-1.5 rounded-full overflow-hidden"
                        style={{ background: 'var(--color-border)' }}>
                        <motion.div
                          className="h-full rounded-full"
                          style={{ background: getScoreColor(avgScore) }}
                          initial={{ width: 0 }}
                          animate={{ width: `${avgScore}%` }}
                          transition={{ delay: i * 0.05 + 0.2, duration: 0.6 }}
                        />
                      </div>
                      <span className="text-xs font-bold" style={{ color: getScoreColor(avgScore) }}>
                        {avgScore}%
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                      No data
                    </span>
                  )}
                </td>
              </motion.tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
