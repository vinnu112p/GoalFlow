import { motion } from 'framer-motion';

export const EmptyState = ({ icon = '📭', title, description, action }) => (
  <motion.div
    className="flex flex-col items-center justify-center py-16 px-6 text-center"
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4 }}
  >
    <div className="text-5xl mb-4">{icon}</div>
    <h3 className="text-base font-semibold text-gray-800 mb-1">{title}</h3>
    {description && <p className="text-sm text-gray-500 max-w-xs mb-5">{description}</p>}
    {action && <div>{action}</div>}
  </motion.div>
);
