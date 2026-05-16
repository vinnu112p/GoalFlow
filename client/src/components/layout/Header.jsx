import { useLocation } from 'react-router-dom';
import { Bell, Moon, Sun, Search, ChevronRight } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import useUIStore from '../../store/uiStore';
import useGoalStore from '../../store/goalStore';
import { getActiveWindow, getWindowLabel } from '../../utils/checkInWindow';

const BREADCRUMBS = {
  '/employee/dashboard':        ['Dashboard'],
  '/employee/goals':            ['My Goals'],
  '/employee/goals/create':     ['My Goals', 'Create Goal'],
  '/employee/quarterly-update': ['Quarterly Update'],
  '/manager/dashboard':         ['Dashboard'],
  '/manager/approvals':         ['Approval Queue'],
  '/manager/team-goals':        ['Team Goals'],
  '/manager/checkins':          ['Check-ins'],
  '/admin/dashboard':           ['Dashboard'],
  '/admin/cycles':              ['Cycle Config'],
  '/admin/users':               ['Org Management'],
  '/admin/shared-goals':        ['Shared Goals'],
  '/admin/unlock':              ['Goal Unlocker'],
  '/admin/reports':             ['Reports'],
  '/admin/audit':               ['Audit Logs'],
};

const WINDOW_COLORS = {
  goal_setting: { bg: 'rgba(74,123,255,0.1)', dot: '#4A7BFF', text: '#4A7BFF' },
  Q1: { bg: 'rgba(76,217,100,0.1)', dot: '#4CD964', text: '#16a34a' },
  Q2: { bg: 'rgba(77,168,255,0.1)', dot: '#4DA8FF', text: '#2563eb' },
  Q3: { bg: 'rgba(168,85,247,0.1)', dot: '#A855F7', text: '#7e22ce' },
  Q4: { bg: 'rgba(255,138,91,0.1)', dot: '#FF8A5B', text: '#c2410c' },
};

export const Header = () => {
  const { user } = useAuthStore();
  const { darkMode, toggleDarkMode } = useUIStore();
  const { cycle } = useGoalStore();
  const location = useLocation();

  const crumbs = BREADCRUMBS[location.pathname] || [];
  const activeWindow = cycle ? getActiveWindow(cycle) : null;
  const windowLabel = getWindowLabel(activeWindow);
  const windowColor = activeWindow ? WINDOW_COLORS[activeWindow] : null;

  return (
    <header className="h-14 flex items-center justify-between px-6 flex-shrink-0 transition-colors duration-200"
      style={{
        background: 'var(--color-surface)',
        borderBottom: '1px solid var(--color-border)',
      }}>

      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 text-sm">
        {crumbs.map((crumb, i) => (
          <span key={i} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight size={12} style={{ color: 'var(--color-text-muted)' }} />}
            <span
              style={{
                color: i === crumbs.length - 1
                  ? 'var(--color-text-primary)'
                  : 'var(--color-text-muted)',
                fontWeight: i === crumbs.length - 1 ? '600' : '400',
              }}
            >
              {crumb}
            </span>
          </span>
        ))}
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2">
        {/* Active window badge */}
        {activeWindow && windowColor && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold"
            style={{ background: windowColor.bg, color: windowColor.text }}>
            <span className="w-1.5 h-1.5 rounded-full animate-pulse-slow"
              style={{ background: windowColor.dot }} />
            {windowLabel}
          </div>
        )}

        {/* Dark mode toggle */}
        <button
          onClick={toggleDarkMode}
          className="w-9 h-9 rounded-xl flex items-center justify-center
                     transition-all duration-200 hover:scale-105"
          style={{
            background: darkMode
              ? 'rgba(168,85,247,0.1)'
              : 'var(--color-surface-2)',
            color: darkMode ? '#A855F7' : 'var(--color-text-secondary)',
            border: '1px solid var(--color-border)',
          }}
          title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {darkMode
            ? <Sun size={15} />
            : <Moon size={15} />}
        </button>

        {/* Notification bell */}
        <button
          className="w-9 h-9 rounded-xl flex items-center justify-center
                     transition-all duration-200 hover:scale-105 relative"
          style={{
            background: 'var(--color-surface-2)',
            color: 'var(--color-text-secondary)',
            border: '1px solid var(--color-border)',
          }}
          title="Notifications"
        >
          <Bell size={15} />
        </button>

        {/* User avatar */}
        <div className="flex items-center gap-2.5 ml-1">
          <div className="w-8 h-8 rounded-full flex items-center justify-center
                          text-white text-xs font-bold"
            style={{
              background: 'linear-gradient(135deg, var(--color-primary) 0%, #06B6D4 100%)',
            }}>
            {user?.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
          </div>
          <div className="hidden md:block">
            <p className="text-xs font-semibold leading-none mb-0.5"
              style={{ color: 'var(--color-text-primary)' }}>
              {user?.name?.split(' ')[0]}
            </p>
            <p className="text-[10px] capitalize leading-none"
              style={{ color: 'var(--color-text-muted)' }}>
              {user?.role}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};
