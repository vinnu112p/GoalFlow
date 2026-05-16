import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Target, CheckSquare, Users, Settings,
  BarChart3, ClipboardList, LogOut, ChevronLeft, ChevronRight,
  Shield, Calendar, FileText, Share2, AlertTriangle, Unlock, Zap,
} from 'lucide-react';
import useAuthStore from '../../store/authStore';
import useUIStore from '../../store/uiStore';
import { authService } from '../../services/auth.service';
import toast from 'react-hot-toast';

const NAV_ITEMS = {
  employee: [
    { to: '/employee/dashboard',        icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/employee/goals',            icon: Target,          label: 'My Goals' },
    { to: '/employee/quarterly-update', icon: CheckSquare,     label: 'Quarterly Update' },
  ],
  manager: [
    { to: '/manager/dashboard',  icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/manager/approvals',  icon: ClipboardList,   label: 'Approval Queue' },
    { to: '/manager/team-goals', icon: Users,           label: 'Team Goals' },
    { to: '/manager/checkins',   icon: CheckSquare,     label: 'Check-ins' },
  ],
  admin: [
    { to: '/admin/dashboard',    icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/cycles',       icon: Calendar,        label: 'Cycle Config' },
    { to: '/admin/users',        icon: Users,           label: 'Org Management' },
    { to: '/admin/shared-goals', icon: Share2,          label: 'Shared Goals' },
    { to: '/admin/unlock',       icon: Unlock,          label: 'Goal Unlocker' },
    { to: '/admin/reports',      icon: BarChart3,       label: 'Reports' },
    { to: '/admin/audit',        icon: Shield,          label: 'Audit Logs' },
  ],
};

const ROLE_CONFIG = {
  employee: { label: 'Employee',  gradient: 'from-blue-500 to-cyan-400' },
  manager:  { label: 'Manager',   gradient: 'from-purple-500 to-pink-400' },
  admin:    { label: 'Admin / HR', gradient: 'from-amber-500 to-orange-400' },
};

export const Sidebar = () => {
  const { user, logout: storeLogout } = useAuthStore();
  const { sidebarOpen, toggleSidebar } = useUIStore();
  const navigate = useNavigate();

  const navItems = NAV_ITEMS[user?.role] || [];
  const roleCfg = ROLE_CONFIG[user?.role] || {};
  const initials = user?.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

  const handleLogout = async () => {
    try { await authService.logout(); } catch (_) {}
    storeLogout();
    navigate('/login');
    toast.success('Signed out successfully');
  };

  return (
    <motion.aside
      animate={{ width: sidebarOpen ? 240 : 68 }}
      transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
      className="relative flex flex-col h-screen flex-shrink-0 overflow-hidden"
      style={{
        background: 'var(--color-sidebar-bg)',
        borderRight: '1px solid var(--color-sidebar-border)',
      }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ background: 'linear-gradient(135deg, var(--color-primary) 0%, #06B6D4 100%)' }}>
          <Zap size={16} className="text-white" />
        </div>
        <AnimatePresence>
          {sidebarOpen && (
            <motion.span
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.15 }}
              className="font-bold text-lg whitespace-nowrap"
              style={{ color: 'var(--color-text-primary)' }}
            >
              GoalFlow
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Nav section label */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="px-5 mb-1"
          >
            <span className="text-[10px] font-bold uppercase tracking-widest"
              style={{ color: 'var(--color-text-muted)' }}>
              Navigation
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Nav */}
      <nav className="flex-1 px-2.5 space-y-0.5 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `nav-item group relative ${isActive ? 'active' : ''}`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={17} className="flex-shrink-0 transition-transform duration-200 group-hover:scale-110" />
                <AnimatePresence>
                  {sidebarOpen && (
                    <motion.span
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -6 }}
                      transition={{ duration: 0.15 }}
                      className="text-sm whitespace-nowrap"
                    >
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>

                {/* Active indicator */}
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute inset-0 rounded-xl -z-10"
                    style={{ background: 'var(--color-sidebar-active-bg)' }}
                    transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
                  />
                )}

                {/* Tooltip when collapsed */}
                {!sidebarOpen && (
                  <div className="absolute left-full ml-3 px-2.5 py-1.5 rounded-lg text-xs font-medium
                                  opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50
                                  whitespace-nowrap"
                    style={{
                      background: 'var(--color-surface)',
                      color: 'var(--color-text-primary)',
                      boxShadow: 'var(--shadow-md)',
                      border: '1px solid var(--color-border)',
                    }}>
                    {label}
                  </div>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User section */}
      <div className="p-2.5" style={{ borderTop: '1px solid var(--color-sidebar-border)' }}>
        <div className="flex items-center gap-3 px-2 py-2.5 rounded-xl"
          style={{ background: 'var(--color-sidebar-active-bg)' }}>
          <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${roleCfg.gradient}
                          flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
            {initials}
          </div>
          <AnimatePresence>
            {sidebarOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 min-w-0"
              >
                <p className="text-sm font-semibold truncate" style={{ color: 'var(--color-text-primary)' }}>
                  {user?.name}
                </p>
                <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                  {roleCfg.label}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
          <AnimatePresence>
            {sidebarOpen && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={handleLogout}
                className="p-1.5 rounded-lg transition-colors flex-shrink-0 hover:bg-red-50 dark:hover:bg-red-900/20"
                style={{ color: 'var(--color-text-muted)' }}
                title="Sign out"
              >
                <LogOut size={14} />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={toggleSidebar}
        className="absolute -right-3.5 top-7 w-7 h-7 rounded-full flex items-center justify-center
                   transition-all duration-200 hover:scale-110 z-20 shadow-md"
        style={{
          background: 'var(--color-surface)',
          border: '1.5px solid var(--color-border-strong)',
          color: 'var(--color-text-secondary)',
        }}
      >
        {sidebarOpen
          ? <ChevronLeft size={13} />
          : <ChevronRight size={13} />}
      </button>
    </motion.aside>
  );
};
