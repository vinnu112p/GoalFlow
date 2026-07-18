import { motion } from 'framer-motion';

export const EmptyState = ({ icon, title, description, action }) => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3 }}
    className="flex flex-col items-center justify-center py-16 px-6 text-center"
  >
    {/* Icon container */}
    <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
      style={{
        background: 'var(--color-surface-2)',
        border: '1px solid var(--color-border)',
        color: 'var(--color-text-muted)',
      }}>
      {icon}
    </div>

    <h3 className="text-base font-semibold mb-2" style={{ color: 'var(--color-text-primary)' }}>
      {title}
    </h3>
    <p className="text-sm max-w-xs leading-relaxed mb-6" style={{ color: 'var(--color-text-muted)' }}>
      {description}
    </p>
    {action && <div>{action}</div>}
  </motion.div>
);
