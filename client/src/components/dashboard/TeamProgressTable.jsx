import { motion } from 'framer-motion';
import { StatusBadge } from '../ui/Badge';
import { ProgressBar } from '../ui/ProgressBar';

export const TeamProgressTable = ({ data = [] }) => {
  if (!data.length) return (
    <div className="text-center py-8 text-gray-400 text-sm">No team data available</div>
  );

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-100">
            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Employee</th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Goals</th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Status</th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wide">Avg Score</th>
          </tr>
        </thead>
        <tbody>
          {data.map(({ employee, goals, sheet }, i) => {
            const scores = goals.flatMap((g) => g.achievements?.map((a) => a.progressScore) || []);
            const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;

            return (
              <motion.tr
                key={employee._id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="border-b border-gray-50 hover:bg-gray-50 transition-colors"
              >
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold">
                      {employee.name?.[0]}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{employee.name}</p>
                      <p className="text-xs text-gray-400">{employee.department}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4 text-gray-600">{goals.length}</td>
                <td className="py-3 px-4">
                  <StatusBadge status={sheet?.sheetStatus || 'draft'} />
                </td>
                <td className="py-3 px-4">
                  {avgScore !== null ? (
                    <div className="flex items-center gap-2">
                      <ProgressBar value={avgScore} max={100} color={avgScore >= 80 ? 'success' : avgScore >= 50 ? 'warning' : 'danger'} height="h-1.5" />
                      <span className="text-xs font-medium text-gray-700 w-8">{avgScore}%</span>
                    </div>
                  ) : (
                    <span className="text-xs text-gray-400">No data</span>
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
