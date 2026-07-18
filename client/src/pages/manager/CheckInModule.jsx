import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { MessageSquare, BarChart3 } from 'lucide-react';
import { PageWrapper } from '../../components/layout/PageWrapper';
import { Button } from '../../components/ui/Button';
import { ProgressRing } from '../../components/ui/ProgressRing';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { Modal } from '../../components/ui/Modal';
import { checkinService } from '../../services/checkin.service';
import { QUARTERS, UOM_OPTIONS } from '../../utils/constants';
import StreakBadge from '../../components/goals/StreakBadge';

export default function CheckInModule() {
  const [quarter, setQuarter] = useState('Q1');
  const [teamData, setTeamData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentModal, setCommentModal] = useState(null);
  const [comment, setComment] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);

  const load = async (q) => {
    setLoading(true);
    try {
      const res = await checkinService.getTeamCheckIns(q);
      setTeamData(res.data.data);
    } catch (_) {}
    finally { setLoading(false); }
  };

  useEffect(() => { load(quarter); }, [quarter]);

  const handleAddComment = async () => {
    if (!commentModal) return;
    setCommentLoading(true);
    try {
      await checkinService.addComment(commentModal.goalId, { comment, quarter });
      toast.success('Comment added');
      setCommentModal(null);
      setComment('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add comment');
    } finally {
      setCommentLoading(false);
    }
  };

  return (
    <>
      <PageWrapper>
        <div className="p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h1 className="page-title">Check-in Module</h1>
            {/* Quarter selector */}
            <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
              {QUARTERS.map((q) => (
                <button
                  key={q}
                  onClick={() => setQuarter(q)}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${quarter === q ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
          ) : teamData.length === 0 ? (
            <EmptyState icon={<BarChart3 size={24} />} title="No check-in data" description="No team members have logged achievements for this quarter yet." />
          ) : (
            <div className="space-y-4">
              {teamData.map(({ employee, goals, checkIns }, i) => (
                <motion.div
                  key={employee._id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden"
                >
                  {/* Employee header */}
                  <div className="flex items-center gap-3 p-4 border-b border-gray-100 bg-gray-50">
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white font-bold text-sm">
                      {employee.name?.[0]}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-gray-900 text-sm">{employee.name}</p>
                        <StreakBadge goals={goals} />
                      </div>
                      <p className="text-xs text-gray-400">{employee.department} · {checkIns.length}/{goals.length} logged</p>
                    </div>
                  </div>

                  {/* Goals table */}
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-50">
                        <th className="text-left py-2.5 px-4 text-xs font-semibold text-gray-400 uppercase">Goal</th>
                        <th className="text-left py-2.5 px-3 text-xs font-semibold text-gray-400 uppercase">Target</th>
                        <th className="text-left py-2.5 px-3 text-xs font-semibold text-gray-400 uppercase">Actual</th>
                        <th className="text-left py-2.5 px-3 text-xs font-semibold text-gray-400 uppercase">Score</th>
                        <th className="py-2.5 px-3"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {goals.map((g) => {
                        const ci = checkIns.find((c) => c.goalId === g._id || c.goalId?.toString() === g._id?.toString());
                        const uomOpt = UOM_OPTIONS.find((u) => u.value === g.uom);
                        return (
                          <tr key={g._id} className="border-t border-gray-50 hover:bg-gray-50/50">
                            <td className="py-3 px-4">
                              <p className="font-medium text-gray-800 text-xs">{g.title}</p>
                              <p className="text-xs text-gray-400 flex items-center gap-1">{uomOpt?.icon && <uomOpt.icon size={11} />} {g.thrustArea}</p>
                            </td>
                            <td className="py-3 px-3 text-xs text-gray-500">{g.target ?? '—'}</td>
                            <td className="py-3 px-3 text-xs font-medium text-gray-700">{ci?.actual ?? <span className="text-gray-300">—</span>}</td>
                            <td className="py-3 px-3">
                              {ci ? <ProgressRing percent={ci.progressScore} size={36} color="auto" /> : <span className="text-xs text-gray-300">—</span>}
                            </td>
                            <td className="py-3 px-3">
                              <button
                                onClick={() => { setCommentModal({ goalId: g._id, goalTitle: g.title }); setComment(ci?.managerComment || ''); }}
                                className="p-1.5 rounded-lg text-gray-400 hover:text-primary hover:bg-primary-light transition-colors"
                                title="Add comment"
                              >
                                <MessageSquare size={14} />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </PageWrapper>

      <Modal isOpen={!!commentModal} onClose={() => setCommentModal(null)} title="Add Check-in Comment" size="sm">
        {commentModal && (
          <div className="space-y-4">
            <p className="text-xs text-gray-500 bg-gray-50 rounded-lg p-2">{commentModal.goalTitle}</p>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              placeholder="Add your feedback or observation..."
              className="input-field resize-none"
            />
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setCommentModal(null)}>Cancel</Button>
              <Button loading={commentLoading} onClick={handleAddComment}>Save Comment</Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
