import { createBrowserRouter } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import RoleRedirect from './RoleRedirect';

// Auth
import Login from '../pages/auth/Login';

// Employee
import EmployeeDashboard from '../pages/employee/EmployeeDashboard';
import MyGoals from '../pages/employee/MyGoals';
import CreateGoal from '../pages/employee/CreateGoal';
import QuarterlyUpdate from '../pages/employee/QuarterlyUpdate';

// Manager
import ManagerDashboard from '../pages/manager/ManagerDashboard';
import TeamGoals from '../pages/manager/TeamGoals';
import ApprovalQueue from '../pages/manager/ApprovalQueue';
import CheckInModule from '../pages/manager/CheckInModule';
import TriageMode from '../pages/manager/TriageMode';

// Admin
import AdminDashboard from '../pages/admin/AdminDashboard';
import CycleConfig from '../pages/admin/CycleConfig';
import OrgManagement from '../pages/admin/OrgManagement';
import AuditLogs from '../pages/admin/AuditLogs';
import Reports from '../pages/admin/Reports';
import SharedGoalPush from '../pages/admin/SharedGoalPush';
import GoalUnlocker from '../pages/admin/GoalUnlocker';

// Shared
import NotFound from '../pages/shared/NotFound';
import Unauthorized from '../pages/shared/Unauthorized';

const router = createBrowserRouter([
  { path: '/', element: <RoleRedirect /> },
  { path: '/login', element: <Login /> },
  { path: '/unauthorized', element: <Unauthorized /> },

  // Employee routes
  {
    path: '/employee/dashboard',
    element: <ProtectedRoute allowedRoles={['employee']}><EmployeeDashboard /></ProtectedRoute>,
  },
  {
    path: '/employee/goals',
    element: <ProtectedRoute allowedRoles={['employee']}><MyGoals /></ProtectedRoute>,
  },
  {
    path: '/employee/goals/create',
    element: <ProtectedRoute allowedRoles={['employee']}><CreateGoal /></ProtectedRoute>,
  },
  {
    path: '/employee/quarterly-update',
    element: <ProtectedRoute allowedRoles={['employee']}><QuarterlyUpdate /></ProtectedRoute>,
  },

  // Manager routes
  {
    path: '/manager/dashboard',
    element: <ProtectedRoute allowedRoles={['manager']}><ManagerDashboard /></ProtectedRoute>,
  },
  {
    path: '/manager/team-goals',
    element: <ProtectedRoute allowedRoles={['manager']}><TeamGoals /></ProtectedRoute>,
  },
  {
    path: '/manager/approvals',
    element: <ProtectedRoute allowedRoles={['manager']}><ApprovalQueue /></ProtectedRoute>,
  },
  {
    path: '/manager/checkins',
    element: <ProtectedRoute allowedRoles={['manager']}><CheckInModule /></ProtectedRoute>,
  },
  {
    path: '/manager/triage',
    element: <ProtectedRoute allowedRoles={['manager']}><TriageMode /></ProtectedRoute>,
  },

  // Admin routes
  {
    path: '/admin/dashboard',
    element: <ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>,
  },
  {
    path: '/admin/cycles',
    element: <ProtectedRoute allowedRoles={['admin']}><CycleConfig /></ProtectedRoute>,
  },
  {
    path: '/admin/users',
    element: <ProtectedRoute allowedRoles={['admin']}><OrgManagement /></ProtectedRoute>,
  },
  {
    path: '/admin/audit',
    element: <ProtectedRoute allowedRoles={['admin']}><AuditLogs /></ProtectedRoute>,
  },
  {
    path: '/admin/reports',
    element: <ProtectedRoute allowedRoles={['admin']}><Reports /></ProtectedRoute>,
  },
  {
    path: '/admin/shared-goals',
    element: <ProtectedRoute allowedRoles={['admin']}><SharedGoalPush /></ProtectedRoute>,
  },
  {
    path: '/admin/unlock',
    element: <ProtectedRoute allowedRoles={['admin']}><GoalUnlocker /></ProtectedRoute>,
  },

  { path: '*', element: <NotFound /> },
]);

export default router;
