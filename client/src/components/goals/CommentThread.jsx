import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import useAuthStore from '../../store/authStore';
import { goalService } from '../../services/goal.service';
import { CommentInput } from './CommentInput';

const ROLE_COLORS = {
  employee: 'bg-primary text-white',
  manager: 'bg-emerald-600 text-white',
  admin: 'bg-indigo-600 text-white',
};

export const CommentThread = ({ goalId }) => {
  const [comments, setComments] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  const { user } = useAuthStore();

  useEffect(() => {
    let mounted = true;
    goalService.getComments(goalId)
      .then((data) => {
        if (mounted) setComments(data);
      })
      .catch((err) => {
        toast.error(err.response?.data?.message || 'Failed to load comments');
      });
    return () => {
      mounted = false;
    };
  }, [goalId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [comments]);

  const handleSend = async () => {
    if (!input.trim()) return;
    setSending(true);
    try {
      const comment = await goalService.addComment(goalId, input.trim());
      setComments((prev) => [...prev, comment]);
      setInput('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send comment');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mt-4 border-t border-gray-100 pt-4">
      <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
        Discussion ({comments.length})
      </p>

      <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
        {comments.length === 0 && (
          <p className="text-xs text-gray-400 text-center py-2">No comments yet</p>
        )}

        {comments.map((comment, i) => {
          const isMe = comment.authorId?.toString?.() === user?._id?.toString?.() || comment.authorId === user?._id;
          return (
            <motion.div
              key={comment._id || `${comment.authorId}-${i}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              className={`flex gap-2 ${isMe ? 'flex-row-reverse' : ''}`}
            >
              <div className={`text-xs font-bold px-2 py-0.5 rounded-full h-fit mt-1 ${ROLE_COLORS[comment.authorRole] || 'bg-gray-200 text-gray-700'}`}>
                {(comment.authorRole || 'u')[0].toUpperCase()}
              </div>
              <div className={`max-w-xs ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-xs font-medium text-gray-700">{comment.authorName}</span>
                  <span className="text-xs text-gray-400">
                    {new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <p className={`text-sm px-3 py-2 rounded-2xl ${isMe ? 'bg-primary text-white rounded-tr-sm' : 'bg-gray-100 text-gray-800 rounded-tl-sm'}`}>
                  {comment.message}
                </p>
              </div>
            </motion.div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      <CommentInput
        value={input}
        onChange={setInput}
        onSend={handleSend}
        disabled={false}
        sending={sending}
      />
    </div>
  );
};
