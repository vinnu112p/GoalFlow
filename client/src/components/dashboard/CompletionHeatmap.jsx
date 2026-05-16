import { motion } from 'framer-motion';
import { Tooltip } from '../ui/Tooltip';

const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4'];

const getColor = (pct) => {
  if (pct === null || pct === undefined) return 'bg-gray-100 text-gray-400';
  if (pct >= 80) return 'bg-green-100 text-green-700';
  if (pct >= 40) return 'bg-amber-100 text-amber-700';
  return 'bg-red-100 text-red-700';
};

/**
 * CompletionHeatmap — employees × quarters grid.
 * data: [{ employee: { name }, completion: { Q1: 80, Q2: 60, ... } }]
 */
export const CompletionHeatmap = ({ data = [] }) => {
  if (!data.length) return (
    <div className="text-center py-8 text-gray-400 text-sm">No completion data</div>
  );

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th className="text-left py-2 px-3 text-xs font-semibold text-gray-500 uppercase">Employee</th>
            {QUARTERS.map((q) => (
              <th key={q} className="text-center py-2 px-3 text-xs font-semibold text-gray-500 uppercase w-16">{q}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map(({ employee, completion }, i) => (
            <motion.tr
              key={employee._id || i}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              className="border-t border-gray-50"
            >
              <td className="py-2 px-3">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {employee.name?.[0]}
                  </div>
                  <span className="text-xs font-medium text-gray-700 truncate max-w-[120px]">{employee.name}</span>
                </div>
              </td>
              {QUARTERS.map((q) => {
                const pct = completion?.[q];
                return (
                  <td key={q} className="py-2 px-3 text-center">
                    <Tooltip content={pct != null ? `${pct}% complete` : 'No data'}>
                      <span className={`inline-block w-10 py-1 rounded-md text-xs font-semibold ${getColor(pct)}`}>
                        {pct != null ? `${pct}%` : '—'}
                      </span>
                    </Tooltip>
                  </td>
                );
              })}
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
