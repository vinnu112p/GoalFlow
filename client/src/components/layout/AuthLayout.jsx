import { motion } from 'framer-motion';
import { Zap, Moon, Sun } from 'lucide-react';
import useUIStore from '../../store/uiStore';

export const AuthLayout = ({ children }) => {
  const { darkMode, toggleDarkMode } = useUIStore();

  return (
    <div className="min-h-screen flex transition-colors duration-200"
      style={{ background: 'var(--color-bg)' }}>

      {/* ── Left panel — Hero branding ── */}
      <div
        className="hidden lg:flex lg:w-1/2 xl:w-3/5 relative flex-col justify-between p-12 overflow-hidden"
        style={darkMode ? {
          background: 'linear-gradient(135deg, #0B1020 0%, #111827 60%, #1a1040 100%)',
        } : {
          background: 'linear-gradient(135deg, #EEF3FF 0%, #F5F7FB 60%, #EEF7FF 100%)',
          borderRight: '1px solid var(--color-border)',
        }}
      >
        {/* Background glow orbs */}
        {darkMode ? (
          <>
            <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-20 blur-3xl pointer-events-none animate-glow-pulse"
              style={{ background: 'radial-gradient(circle, #A855F7 0%, transparent 70%)' }} />
            <div className="absolute bottom-1/3 right-1/4 w-72 h-72 rounded-full opacity-15 blur-3xl pointer-events-none"
              style={{ background: 'radial-gradient(circle, #06B6D4 0%, transparent 70%)' }} />
          </>
        ) : (
          <>
            <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-30 blur-3xl pointer-events-none"
              style={{ background: 'radial-gradient(circle, rgba(74,123,255,0.3) 0%, transparent 70%)' }} />
            <div className="absolute bottom-1/3 right-1/4 w-72 h-72 rounded-full opacity-25 blur-3xl pointer-events-none"
              style={{ background: 'radial-gradient(circle, rgba(6,182,212,0.25) 0%, transparent 70%)' }} />
          </>
        )}

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
            style={{ background: darkMode
              ? 'linear-gradient(135deg, #A855F7 0%, #06B6D4 100%)'
              : 'linear-gradient(135deg, #4A7BFF 0%, #06B6D4 100%)' }}>
            <Zap size={18} className="text-white" />
          </div>
          <span className="text-2xl font-bold"
            style={{ color: darkMode ? '#F9FAFB' : 'var(--color-text-primary)' }}>
            GoalFlow
          </span>
        </div>

        {/* Hero content */}
        <div className="relative z-10 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <h1 className="text-5xl font-bold leading-tight mb-4"
              style={{ color: darkMode ? '#F9FAFB' : 'var(--color-text-primary)' }}>
              Enterprise Goal
              <br />
              <span className={darkMode ? "text-gradient-dark" : "text-gradient-light"}>
                Management
              </span>
            </h1>
            <p className="text-lg leading-relaxed max-w-md"
              style={{ color: darkMode ? '#9CA3AF' : 'var(--color-text-secondary)' }}>
              Align your team's goals, track quarterly progress, and drive measurable outcomes with a premium enterprise-grade platform.
            </p>
          </motion.div>

          {/* Feature pills */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="flex flex-wrap gap-3"
          >
            {['Goal Alignment', 'Quarterly Reviews', 'Team Analytics', 'Cycle Management'].map((f) => (
              <span key={f}
                className="px-3 py-1.5 rounded-full text-xs font-semibold"
                style={darkMode ? {
                  background: 'rgba(255,255,255,0.06)',
                  color: '#9CA3AF',
                  border: '1px solid rgba(255,255,255,0.1)',
                } : {
                  background: 'rgba(74,123,255,0.1)',
                  color: '#4A7BFF',
                  border: '1px solid rgba(74,123,255,0.2)',
                }}>
                {f}
              </span>
            ))}
          </motion.div>
        </div>

        {/* Footer */}
        <p className="relative z-10 text-xs"
          style={{ color: darkMode ? '#4B5563' : 'var(--color-text-muted)' }}>
          AtomQuest Hackathon 1.0 © 2025
        </p>
      </div>

      {/* ── Right panel — Form ── */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 relative">

        {/* Theme toggle — top right of form panel */}
        <button
          onClick={toggleDarkMode}
          className="absolute top-6 right-6 w-9 h-9 rounded-xl flex items-center justify-center
                     transition-all duration-200 hover:scale-105"
          style={{
            background: darkMode ? 'rgba(168,85,247,0.1)' : 'var(--color-surface)',
            color: darkMode ? '#A855F7' : 'var(--color-text-secondary)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-sm)',
          }}
          title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {darkMode ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex lg:hidden items-center gap-3 mb-10 justify-center">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, var(--color-primary) 0%, #06B6D4 100%)' }}>
              <Zap size={16} className="text-white" />
            </div>
            <span className="text-xl font-bold" style={{ color: 'var(--color-text-primary)' }}>
              GoalFlow
            </span>
          </div>

          {/* Form card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
            className="card p-8"
          >
            {children}
          </motion.div>
        </div>
      </div>
    </div>
  );
};
