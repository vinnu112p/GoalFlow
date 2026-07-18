import { BarChart3 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { checkinService } from '../../services/checkin.service';
import { ProgressRing } from '../ui/ProgressRing';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { EmptyState } from '../ui/EmptyState';

export const CheckInHistory = ({ goalId }) => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!goalId) return;
    checkinService.getHistory(goalId)
      .then((r) => setHistory(r.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [goalId]);

  if (loading) return <div className="flex justify-center py-6"><LoadingSpinner /></div>;
  if (!history.length) return (
    <EmptyState icon={<BarChart3 size={24} />} title="No check-ins yet" description="Achievements will appear here after quarterly logging." />
  );

  return (
    <div className="space-y-3">
      {history.map((ci, i) => (
        <motion.div
          key={ci._id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.06 }}
          className="flex items-center justify-between p-4 bg-gray-50 rounded-xl"
        >
          <div>
            <p className="text-sm font-semibold text-gray-800">{ci.quarter}</p>
            <p className="text-xs text-gray-500 mt-0.5">
              Actual: <strong>{ci.actual ?? ci.actualDate ?? '—'}</strong>
            </p>
            {ci.managerComment && (
              <p className="text-xs text-indigo-600 mt-1 italic">"{ci.managerComment}"</p>
            )}
          </div>
          <ProgressRing percent={ci.progressScore ?? 0} size={52} color="auto" />
        </motion.div>
      ))}
    </div>
  );
};
