import { ClipboardList } from 'lucide-react';
import { useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { goalService } from '../../services/goal.service';

export const CloneBanner = ({ onCloned, onDismiss }) => {
  const [loading, setLoading] = useState(false);

  const handleClone = async () => {
    setLoading(true);
    try {
      const clonedGoals = await goalService.cloneFromLastCycle();
      toast.success(`${clonedGoals.length} goals cloned. Update targets before submitting.`);
      onCloned(clonedGoals);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not clone goals');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 px-5 py-4 rounded-xl border border-primary/20 bg-indigo-50"
    >
      <div className="flex items-center gap-3">
        <ClipboardList size={22} className="text-primary shrink-0" />
        <div>
          <p className="text-sm font-semibold text-primary">You have goals from last cycle</p>
          <p className="text-xs text-gray-500 mt-0.5">Clone them as a starting point. Targets and dates will be cleared for this cycle.</p>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        <button
          onClick={handleClone}
          disabled={loading}
          className="text-sm font-medium bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary-dark transition-colors disabled:opacity-50"
        >
          {loading ? 'Cloning...' : 'Clone Goals'}
        </button>
        <button
          onClick={onDismiss}
          className="text-sm text-gray-500 hover:text-gray-700 px-3 py-2"
        >
          Dismiss
        </button>
      </div>
    </motion.div>
  );
};
