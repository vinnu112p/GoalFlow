import { useLocation } from 'react-router-dom';
import { Bell, Moon, Sun } from 'lucide-react';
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
  '/admin/reports':             ['Reports'],
  '/admin/audit':               ['Audit Logs'],
};

export const Header = () => {
  const { user } = useAuthStore();
  const { darkMode, toggleDarkMode } = useUIStore();
  const { cycle } = useGoalStore();
  const location = useLocation();

  const crumbs = BREADCRUMBS[location.pathname] || [];
  const activeWindow = cycle ? getActiveWindow(cycle) : null;
  const windowLabel = getWindowLabel(activeWindow);

  return (
    <header className="h-14 bg-white border-b border-gray-100 flex items-center justify-between px-6 flex-shrink-0">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm">
        {crumbs.map((crumb, i) => (
          <span key={i} className="flex items-center gap-2">
            {i > 0 && <span className="text-gray-300">/</span>}
            <span className={i === crumbs.length - 1 ? 'font-semibold text-gray-900' : 'text-gray-500'}>
              {crumb}
            </span>
          </span>
        ))}
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {/* Active window badge */}
        {activeWindow && (
          <div className="flex items-center gap-1.5 px-3 py-1 bg-primary-light rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse-slow" />
            <span className="text-xs font-medium text-primary">{windowLabel}</span>
          </div>
        )}

        {/* Dark mode toggle */}
        <button
          onClick={toggleDarkMode}
          className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
        >
          {darkMode ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        {/* Notification bell (placeholder) */}
        <button className="relative p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors">
          <Bell size={16} />
        </button>

        {/* User avatar */}
        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white text-sm font-bold">
          {user?.name?.[0]?.toUpperCase()}
        </div>
      </div>
    </header>
  );
};
