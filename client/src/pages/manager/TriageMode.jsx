import { CheckCircle2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { goalService } from '../../services/goal.service';
import { TriageCard } from '../../components/manager/TriageCard';
import { ReturnReasonModal } from '../../components/manager/ReturnReasonModal';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';

export default function TriageMode() {
  const [sheets, setSheets] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showReturn, setShowReturn] = useState(false);
  const [direction, setDirection] = useState(1);
  const [actionLoading, setActionLoading] = useState(false);
  const navigate = useNavigate();

  const loadPending = useCallback(async () => {
    setLoading(true);
    try {
      const pending = await goalService.getPendingSheets();
      setSheets(pending);
      setCurrentIdx(0);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load pending sheets');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPending();
  }, [loadPending]);

  const current = sheets[currentIdx];
  const total = sheets.length;

  const handleApprove = useCallback(async () => {
    if (!current) return;
    setActionLoading(true);
    try {
      await goalService.approveSheet(current.employee._id);
      toast.success(`Approved - ${current.employee.name}`);
      setDirection(1);
      setSheets((prev) => prev.filter((item) => item.employee._id !== current.employee._id));
      setCurrentIdx(0);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Approval failed');
    } finally {
      setActionLoading(false);
    }
  }, [current]);

  const handleReturnConfirm = useCallback(async (comment) => {
    if (!current) return;
    setActionLoading(true);
    try {
      await goalService.returnSheet(current.employee._id, comment);
      toast.success(`Returned to ${current.employee.name}`);
      setShowReturn(false);
      setDirection(1);
      setSheets((prev) => prev.filter((item) => item.employee._id !== current.employee._id));
      setCurrentIdx(0);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Return failed');
    } finally {
      setActionLoading(false);
    }
  }, [current]);

  useEffect(() => {
    const handler = (e) => {
      if (actionLoading) return;
      if (e.key === 'a' || e.key === 'A') handleApprove();
      if (e.key === 'r' || e.key === 'R') setShowReturn(true);
      if (e.key === 'ArrowRight') {
        setDirection(1);
        setCurrentIdx((i) => Math.min(i + 1, Math.max(total - 1, 0)));
      }
      if (e.key === 'ArrowLeft') {
        setDirection(-1);
        setCurrentIdx((i) => Math.max(i - 1, 0));
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [actionLoading, handleApprove, total]);

  const progress = useMemo(() => {
    if (total === 0) return 100;
    return Math.round((currentIdx / total) * 100);
  }, [currentIdx, total]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (total === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4 px-4">
        <CheckCircle2 size={56} style={{ color: 'var(--color-success)' }} />
        <h2 className="text-2xl font-bold text-gray-800">All reviews done!</h2>
        <p className="text-gray-500">No pending submissions in the queue.</p>
        <button
          onClick={() => navigate('/manager/approvals')}
          className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold"
        >
          Back to Approval Queue
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="bg-white border-b border-gray-200 px-6 md:px-8 py-4 flex items-center justify-between gap-4">
        <button
          onClick={() => navigate('/manager/approvals')}
          className="text-sm text-gray-500 hover:text-gray-700"
        >
          ← Exit Triage Mode
        </button>

        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">
            <span className="font-bold text-primary">{Math.min(currentIdx + 1, total)}</span> of {total}
          </span>
          <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-primary rounded-full"
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.25 }}
            />
          </div>
        </div>

        <div className="hidden md:flex items-center gap-3 text-xs text-gray-400">
          <span className="bg-gray-100 px-2 py-1 rounded font-mono">A</span> Approve
          <span className="bg-gray-100 px-2 py-1 rounded font-mono">R</span> Return
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 md:p-8">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={current.employee._id}
            custom={direction}
            variants={{
              enter: (d) => ({ x: d > 0 ? 50 : -50, opacity: 0 }),
              center: { x: 0, opacity: 1 },
              exit: (d) => ({ x: d > 0 ? -50 : 50, opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="w-full max-w-4xl"
          >
            <TriageCard
              sheet={current}
              onApprove={handleApprove}
              onReturn={() => setShowReturn(true)}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {showReturn && (
        <ReturnReasonModal
          employeeName={current.employee.name}
          onConfirm={handleReturnConfirm}
          onClose={() => setShowReturn(false)}
        />
      )}
    </div>
  );
}
