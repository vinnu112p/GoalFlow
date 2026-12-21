import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Check, CheckCircle2, AlertCircle, MessageSquare, ShieldAlert } from 'lucide-react';
import { useNotifications } from '../../hooks/useNotifications';

const formatTimeAgo = (dateStr) => {
  const date = new Date(dateStr);
  const now = new Date();
  const seconds = Math.floor((now - date) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

const getNotificationIcon = (type) => {
  switch (type) {
    case 'GOAL_APPROVED':
      return <CheckCircle2 size={16} className="text-emerald-500" />;
    case 'GOAL_RETURNED':
      return <AlertCircle size={16} className="text-amber-500" />;
    case 'BLOCKER_FLAGGED':
      return <ShieldAlert size={16} className="text-red-500" />;
    case 'COMMENT_ADDED':
      return <MessageSquare size={16} className="text-blue-500" />;
    default:
      return <Bell size={16} className="text-indigo-500" />;
  }
};

export const NotificationCenter = () => {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotificationClick = async (notif) => {
    setIsOpen(false);
    if (!notif.read) {
      await markRead(notif._id);
    }
    if (notif.link) {
      navigate(notif.link);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger Bell Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={unreadCount > 0 ? `Notifications (${unreadCount} unread)` : 'Notifications'}
        aria-expanded={isOpen}
        className="w-9 h-9 rounded-xl flex items-center justify-center
                   transition-all duration-200 hover:scale-105 relative"
        style={{
          background: 'var(--color-surface-2)',
          color: 'var(--color-text-secondary)',
          border: '1px solid var(--color-border)',
        }}
        title="Notifications"
      >
        <Bell size={15} aria-hidden="true" />
        
        {/* Pulsing Badge */}
        <AnimatePresence>
          {unreadCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white
                         text-[9px] font-bold rounded-full flex items-center justify-center"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      {/* Dropdown Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="absolute right-0 mt-2 w-80 max-h-[420px] rounded-2xl shadow-xl overflow-hidden z-50 flex flex-col"
            style={{
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b"
                 style={{ borderColor: 'var(--color-border)' }}>
              <span className="font-semibold text-sm" style={{ color: 'var(--color-text-primary)' }}>
                Notifications
              </span>
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 transition flex items-center gap-1"
                >
                  <Check size={12} />
                  Mark all read
                </button>
              )}
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto max-h-[300px] divide-y"
                 style={{ divideColor: 'var(--color-border)' }}>
              {notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <CheckCircle2 size={22} className="mb-1.5" style={{ color: 'var(--color-success)' }} />
                  <p className="text-xs font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                    You're all caught up
                  </p>
                  <p className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
                    No notifications yet.
                  </p>
                </div>
              ) : (
                notifications.map((notif) => (
                  <div
                    key={notif._id}
                    onClick={() => handleNotificationClick(notif)}
                    className="flex items-start gap-3 p-3.5 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 transition relative"
                    style={{
                      background: notif.read ? 'transparent' : 'rgba(79, 70, 229, 0.03)',
                    }}
                  >
                    {/* Icon */}
                    <div className="mt-0.5 w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                         style={{ background: 'var(--color-surface-2)' }}>
                      {getNotificationIcon(notif.type)}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 pr-2">
                      <p className="text-xs font-semibold leading-normal mb-0.5 truncate"
                         style={{ color: notif.read ? 'var(--color-text-secondary)' : 'var(--color-text-primary)' }}>
                        {notif.title}
                      </p>
                      <p className="text-[10px] leading-tight line-clamp-2"
                         style={{ color: 'var(--color-text-muted)' }}>
                        {notif.body}
                      </p>
                      <p className="text-[9px] mt-1.5 flex items-center gap-1"
                         style={{ color: 'var(--color-text-muted)' }}>
                        {formatTimeAgo(notif.createdAt)}
                      </p>
                    </div>

                    {/* Unread marker dot */}
                    {!notif.read && (
                      <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full mt-1.5 flex-shrink-0 absolute right-4" />
                    )}
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
export default NotificationCenter;
