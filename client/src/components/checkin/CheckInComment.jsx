import { useState } from 'react';
import { Button } from '../ui/Button';

export const CheckInComment = ({ goalId, quarter, existingComment = '', onSave }) => {
  const [comment, setComment] = useState(existingComment);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    try {
      await onSave({ comment, quarter });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        rows={3}
        placeholder="Add your feedback or observation..."
        className="input-field resize-none"
      />
      <div className="flex justify-end">
        <Button size="sm" loading={loading} onClick={handleSave}>
          Save Comment
        </Button>
      </div>
    </div>
  );
};
