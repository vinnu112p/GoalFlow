import { motion } from 'framer-motion';
import { ProgressBar } from '../ui/ProgressBar';

/**
 * ManagerEffectivenessTable — ranks managers by team check-in completion rate.
 * data: [{ manager: { name, department }, teamSize, completionRate, approvedCount }]
 */
export const ManagerEffectivenessTable = ({ data = [] }) => {
  if (!data.length) return (
    <div className="text-center py-8 text-gray-400 text-sm">No manager data available</div>
  );

  const sorted = [...data].sort((a, b) => b.completionRate - a.completionRate);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-100">
            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">#</th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Manager</th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Team Size</th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase">Approved</th>
            <th className="text-left py-3 px-4 text-xs font-semibold text-gray-500 uppercase w-40">Completion Rate</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map(({ manager, teamSize, completionRate, approvedCount }, i) => (
            <motion.tr
              key={manager._id || i}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.05 }}
              className="border-t border-gray-50 hover:bg-gray-50/50"
            >
              <td className="py-3 px-4 text-xs font-bold text-gray-400">#{i + 1}</td>
              <td className="py-3 px-4">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold">
                    {manager.name?.[0]}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-xs">{manager.name}</p>
                    <p className="text-xs text-gray-400">{manager.department}</p>
                  </div>
                </div>
              </td>
              <td className="py-3 px-4 text-xs text-gray-600">{teamSize}</td>
              <td className="py-3 px-4 text-xs text-gray-600">{approvedCount}</td>
              <td className="py-3 px-4">
                <div className="flex items-center gap-2">
                  <ProgressBar
                    value={completionRate}
                    max={100}
                    color={completionRate >= 80 ? 'success' : completionRate >= 50 ? 'warning' : 'danger'}
                    height="h-1.5"
                  />
                  <span className="text-xs font-semibold text-gray-700 w-8">{completionRate}%</span>
                </div>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
