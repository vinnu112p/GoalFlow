import { motion } from 'framer-motion';

export const WeightageBar = ({ total }) => {
  const clamped = Math.min(total, 100);
  const isValid = total === 100;
  const isOver = total > 100;

  const barColor = isValid ? 'bg-success' : isOver ? 'bg-danger' : 'bg-warning';
  const textColor = isValid ? 'text-success' : isOver ? 'text-danger' : 'text-warning';
  const bgColor = isValid ? 'bg-green-50 border-green-200' : isOver ? 'bg-red-50 border-red-200' : 'bg-amber-50 border-amber-200';

  const message = isValid
    ? '✓ Ready to submit — weightage is 100%'
    : isOver
    ? `⚠ Exceeds 100% — reduce by ${total - 100}%`
    : `${100 - total}% remaining to reach 100%`;

  return (
    <div className={`rounded-xl border p-4 ${bgColor}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-700">Total Weightage</span>
        <span className={`text-sm font-bold ${textColor}`}>{total}%</span>
      </div>
      <div className="w-full bg-white/60 rounded-full h-2.5 overflow-hidden">
        <motion.div
          className={`h-2.5 rounded-full ${barColor}`}
          animate={{ width: `${clamped}%` }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        />
      </div>
      <p className={`text-xs mt-2 font-medium ${textColor}`}>{message}</p>
    </div>
  );
};
