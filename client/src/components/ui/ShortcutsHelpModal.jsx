import { motion } from 'framer-motion';
import { Keyboard, X } from 'lucide-react';

export const ShortcutsHelpModal = ({ onClose }) => {
  const shortcutList = [
    { key: 'N', description: 'Create new goal (Employee only)', route: '/employee/goals/create' },
    { key: 'A', description: 'Open sheet approvals queue (Manager/Admin)', route: '/manager/approvals' },
    { key: '?', description: 'Toggle this shortcuts helper menu' },
    { key: 'Esc', description: 'Close any active overlay / modal' }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-sm bg-white dark:bg-gray-950 border border-gray-150 dark:border-gray-800/80 rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="p-4 border-b border-gray-100 dark:border-gray-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Keyboard size={16} className="text-violet-500" />
            <span className="text-sm font-bold text-gray-900 dark:text-gray-100">Keyboard Shortcuts</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors"
          >
            <X size={15} />
          </button>
        </div>

        {/* Shortcuts list */}
        <div className="p-4 space-y-3">
          {shortcutList.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between gap-4">
              <span className="text-xs text-gray-600 dark:text-gray-400">{item.description}</span>
              <kbd className="px-2.5 py-1 text-[10px] font-bold font-mono rounded bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-800 dark:text-gray-200 shadow-sm min-w-[30px] text-center">
                {item.key}
              </kbd>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-3 bg-gray-50 dark:bg-gray-900/30 border-t border-gray-100 dark:border-gray-800/80 text-center text-[10px] text-gray-400">
          Press any shortcut key when not editing text
        </div>
      </motion.div>
    </div>
  );
};
