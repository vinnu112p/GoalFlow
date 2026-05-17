import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DiffRow } from './DiffRow';
import { goalService } from '../../services/goal.service';

const FIELDS = [
  { key: 'thrustArea', label: 'Thrust Area' },
  { key: 'title', label: 'Title' },
  { key: 'description', label: 'Description' },
  { key: 'uom', label: 'UoM' },
  { key: 'target', label: 'Target' },
  { key: 'weightage', label: 'Weightage (%)' },
];

export const VersionHistoryModal = ({ goalId, goalTitle, onClose }) => {
  const [snapshots, setSnapshots] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    goalService.getHistory(goalId).then((res) => setSnapshots(res)).finally(() => setLoading(false));
  }, [goalId]);

  return (
    <AnimatePresence>
      <motion.div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
        <motion.div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[80vh] overflow-y-auto" initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} onClick={(e) => e.stopPropagation()}>
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900">📋 Version History</h2>
            <p className="text-sm text-gray-500 mt-0.5">{goalTitle}</p>
          </div>

          <div className="p-6 space-y-6">
            {loading && <p className="text-sm text-gray-400">Loading...</p>}
            {snapshots.length === 0 && !loading && <p className="text-sm text-gray-500">No snapshots found.</p>}

            {snapshots.map((snap, i) => {
              const prev = snapshots[i - 1];
              return (
                <div key={snap._id}>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs font-bold bg-indigo-600 text-white px-2 py-0.5 rounded-full">v{snap.version}</span>
                    <span className="text-xs text-gray-400">{new Date(snap.snapshotAt).toLocaleString()}</span>
                  </div>

                  {!prev ? (
                    <p className="text-xs text-gray-400 italic">Original version — no diff</p>
                  ) : (
                    <div>
                      <div className="grid grid-cols-3 gap-3 pb-1 text-xs font-semibold text-gray-400 uppercase tracking-wide">
                        <span>Field</span>
                        <span className="text-red-600">Before</span>
                        <span className="text-emerald-700">After</span>
                      </div>
                      {FIELDS.map((f) => (
                        <DiffRow key={f.key} label={f.label} oldVal={prev.data[f.key]} newVal={snap.data[f.key]} />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default VersionHistoryModal;
