import { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

export const ReturnReasonModal = ({ employeeName, onConfirm, onClose }) => {
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    if (!comment.trim()) return;
    setLoading(true);
    try {
      await onConfirm(comment.trim());
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title="Return for Revision" size="sm">
      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          Return this sheet to {employeeName}. Add a clear reason so they can fix it quickly.
        </p>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={4}
          placeholder="e.g. Please adjust weightage and clarify the Q3 target."
          className="input-field resize-none"
          maxLength={500}
        />
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button variant="danger" loading={loading} onClick={handleConfirm} disabled={!comment.trim()}>
            Return Sheet
          </Button>
        </div>
      </div>
    </Modal>
  );
};
