import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Unlock, Search, MousePointerClick, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { StatusBadge } from '../../components/ui/Badge';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { adminService } from '../../services/admin.service';
import { goalService } from '../../services/goal.service';
import api from '../../services/api';

export default function GoalUnlocker() {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [goals, setGoals] = useState([]);
  const [loadingGoals, setLoadingGoals] = useState(false);
  const [unlockModal, setUnlockModal] = useState(null);
  const [reason, setReason] = useState('');
  const [unlocking, setUnlocking] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    adminService.getAllUsers()
      .then((r) => setUsers(r.data.data.filter((u) => u.role === 'employee')))
      .catch(() => {});
  }, []);

  const loadGoals = async (user) => {
    setSelectedUser(user);
    setLoadingGoals(true);
    try {
      const res = await api.get(`/goals/employee/${user._id}`);
      setGoals(res.data.data);
    } catch (_) {
      setGoals([]);
    } finally {
      setLoadingGoals(false);
    }
  };

  const handleUnlock = async () => {
    if (!unlockModal || !reason.trim()) {
      toast.error('Please provide a reason');
      return;
    }
    setUnlocking(true);
    try {
      await goalService.unlockGoal(unlockModal._id, reason);
      toast.success('Goal unlocked successfully');
      setUnlockModal(null);
      setReason('');
      if (selectedUser) loadGoals(selectedUser);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to unlock goal');
    } finally {
      setUnlocking(false);
    }
  };

  const filtered = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.department?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <PageWrapper>
        <div className="p-6 space-y-5">
          <div>
            <h1 className="page-title">Goal Unlocker</h1>
            <p className="text-sm text-gray-500 mt-1">Unlock approved goals for revision. All changes are audit-logged.</p>
          </div>

          <div className="grid lg:grid-cols-3 gap-5">
            {/* Employee list */}
            <div className="card overflow-hidden">
              <div className="p-4 border-b border-gray-100">
                <div className="relative">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search employees..."
                    className="input-field pl-8 text-sm"
                  />
                </div>
              </div>
              <div className="divide-y divide-gray-50 dark:divide-gray-800/40 max-h-96 overflow-y-auto">
                {filtered.map((u) => (
                  <div
                    key={u._id}
                    onClick={() => loadGoals(u)}
                    className={`flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-white/[0.03] transition-colors ${selectedUser?._id === u._id ? 'bg-primary-light' : ''}`}
                  >
                    <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                      {u.name?.[0]}
                    </div>
                    <div className="min-w-0">
                      <p className={`text-sm font-medium truncate ${selectedUser?._id === u._id ? 'text-primary' : 'text-gray-800 dark:text-gray-200'}`}>{u.name}</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500">{u.department}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Goals panel */}
            <div className="lg:col-span-2 card">
              {!selectedUser ? (
                <EmptyState icon={<MousePointerClick size={24} />} title="Select an employee" description="Choose an employee from the list to view their locked goals." />
              ) : loadingGoals ? (
                <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
              ) : goals.length === 0 ? (
                <EmptyState icon={<Unlock size={24} />} title="No locked goals" description={`${selectedUser.name} has no approved goals to unlock.`} />
              ) : (
                <div className="p-5 space-y-3">
                  <p className="text-sm font-semibold text-gray-700">{selectedUser.name}'s Goals</p>
                  {goals.map((g, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex items-center justify-between p-4 rounded-xl" style={{ background: 'var(--color-surface-2)', border: '1px solid var(--color-border)' }}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">{g.title}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{g.thrustArea} · {g.weightage}%</p>
                      </div>
                      <div className="flex items-center gap-3 ml-3">
                        <StatusBadge status={g.status} />
                        {g.status === 'approved' && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => { setUnlockModal(g); setReason(''); }}
                          >
                            <Unlock size={13} /> Unlock
                          </Button>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </PageWrapper>

      <Modal isOpen={!!unlockModal} onClose={() => setUnlockModal(null)} title="Unlock Goal" size="sm">
        {unlockModal && (
          <div className="space-y-4">
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <p className="text-xs text-amber-700 font-medium flex items-center gap-1.5"><AlertTriangle size={12} /> This action will be audit-logged</p>
              <p className="text-sm text-amber-800 mt-1 font-semibold">{unlockModal.title}</p>
            </div>
            <div>
              <label className="label">Reason for unlocking</label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                placeholder="e.g. Employee needs to update target after business change..."
                className="input-field resize-none"
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setUnlockModal(null)}>Cancel</Button>
              <Button variant="danger" loading={unlocking} onClick={handleUnlock}>
                <Unlock size={14} /> Unlock Goal
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
