import { motion } from 'framer-motion';

export const BlockerAlert = ({ goalTitle, reason, employeeName, flaggedAt }) => (
  <motion.div
    initial={{ opacity: 0, x: -8 }}
    animate={{ opacity: 1, x: 0 }}
    className="flex items-start gap-3 p-3 rounded-lg border border-danger/30 bg-red-50"
  >
    <div className="mt-0.5 relative flex h-3 w-3 flex-shrink-0">
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
      <span className="relative inline-flex rounded-full h-3 w-3 bg-red-600" />
    </div>
    <div>
      <p className="text-sm font-semibold text-red-600">Blocker Flagged</p>
      <p className="text-xs text-gray-600 mt-0.5">
        <span className="font-medium">{goalTitle}</span> — {reason}
      </p>
      <p className="text-xs text-gray-400 mt-1">Flagged by {employeeName} · {flaggedAt ? new Date(flaggedAt).toLocaleDateString() : ''}</p>
    </div>
  </motion.div>
);

export default BlockerAlert;
