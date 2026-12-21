import { useEffect, useState } from 'react';
import { useLocation, useNavigate, Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';
import useAuthStore from '../../store/authStore';
import { connectSocket, disconnectSocket } from '../../services/socket';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { OnboardingFlow } from '../dashboard/OnboardingFlow';
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';
import { ShortcutsHelpModal } from '../ui/ShortcutsHelpModal';

const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.22, ease: [0.4, 0, 0.2, 1] } },
  exit:    { opacity: 0, y: -4, transition: { duration: 0.15 } },
};

export const AppLayout = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const [showShortcuts, setShowShortcuts] = useState(false);

  useEffect(() => {
    if (!document.getElementById('gf-mono-font')) {
      const link = document.createElement('link');
      link.id = 'gf-mono-font';
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&display=swap';
      document.head.appendChild(link);
    }
  }, []);

  useEffect(() => {
    if (user && user._id) {
      connectSocket(user._id);
    }
    return () => {
      disconnectSocket();
    };
  }, [user]);

  useKeyboardShortcuts({
    'n': () => {
      if (user && user.role === 'employee') navigate('/employee/goals/create');
    },
    'a': () => {
      if (user && (user.role === 'manager' || user.role === 'admin')) navigate('/manager/approvals');
    },
    '?': () => {
      setShowShortcuts((prev) => !prev);
    },
    'Escape': () => {
      setShowShortcuts(false);
    }
  });

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--color-bg)' }}>
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto">
          <motion.div
            key={location.pathname}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="h-full"
          >
            {children || <Outlet />}
          </motion.div>
        </main>
      </div>

      {/* Onboarding flow overlays */}
      <OnboardingFlow />

      {/* Keyboard shortcuts cheatsheet */}
      {showShortcuts && (
        <ShortcutsHelpModal onClose={() => setShowShortcuts(false)} />
      )}
    </div>
  );
};
