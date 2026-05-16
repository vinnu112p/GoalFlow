import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Target, CheckSquare, Users, Settings,
  BarChart3, ClipboardList, LogOut, ChevronLeft, ChevronRight,
  Shield, Calendar, FileText, Share2, AlertTriangle, Unlock,
} from 'lucide-react';
import useAuthStore from '../../store/authStore';
import useUIStore from '../../store/uiStore';
import { authService } from '../../services/auth.service';
import toast from 'react-hot-toast';

const NAV_ITEMS = {
  employee: [
    { to: '/employee/dashboard',       icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/employee/goals',           icon: Target,          label: 'My Goals' },
    { to: '/employee/quarterly-update',icon: CheckSquare,     label: 'Quarterly Update' },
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

const ROLE_LABELS = { employee: 'Employee', manager: 'Manager', admin: 'Admin / HR' };
const ROLE_COLORS = { employee: 'bg-blue-500', manager: 'bg-purple-500', admin: 'bg-amber-500' };

export const Sidebar = () => {
  const { user, logout: storeLogout } = useAuthStore();
  const { sidebarOpen, toggleSidebar } = useUIStore();
  const navigate = useNavigate();

  const navItems = NAV_ITEMS[user?.role] || [];

  const handleLogout = async () => {
    try { await authService.logout(); } catch (_) {}
    storeLogout();
    navigate('/login');
    toast.success('Logged out');
  };

  return (
    <motion.aside
      animate={{ width: sidebarOpen ? 240 : 64 }}
      transition={{ duration: 0.25, ease: 'easeInOut' }}
      className="relative flex flex-col h-screen bg-sidebar text-white flex-shrink-0 overflow-hidden"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10">
        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
          <Target size={16} className="text-white" />
        </div>
        <AnimatePresence>
          {sidebarOpen && (
            <motion.span
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.2 }}
              className="font-bold text-white text-lg whitespace-nowrap"
            >
              GoalFlow
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 group relative
               ${isActive
                 ? 'bg-primary text-white'
                 : 'text-indigo-200 hover:bg-white/10 hover:text-white'
               }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={18} className="flex-shrink-0" />
                <AnimatePresence>
                  {sidebarOpen && (
                    <motion.span
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -6 }}
                      transition={{ duration: 0.15 }}
                      className="text-sm font-medium whitespace-nowrap"
                    >
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>
                {/* Tooltip when collapsed */}
                {!sidebarOpen && (
                  <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                    {label}
                  </div>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User section */}
      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 ${ROLE_COLORS[user?.role]}`}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <AnimatePresence>
            {sidebarOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex-1 min-w-0"
              >
                <p className="text-sm font-medium text-white truncate">{user?.name}</p>
                <p className="text-xs text-indigo-300">{ROLE_LABELS[user?.role]}</p>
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
                className="p-1.5 rounded-lg text-indigo-300 hover:text-white hover:bg-white/10 transition-colors flex-shrink-0"
                title="Logout"
              >
                <LogOut size={15} />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Collapse toggle */}
      <button
        onClick={toggleSidebar}
        className="absolute -right-3 top-6 w-6 h-6 bg-white border border-gray-200 rounded-full flex items-center justify-center shadow-sm hover:shadow-md transition-shadow z-10"
      >
        {sidebarOpen ? <ChevronLeft size={12} className="text-gray-600" /> : <ChevronRight size={12} className="text-gray-600" />}
      </button>
    </motion.aside>
  );
};
