import { createBrowserRouter } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import RoleRedirect from './RoleRedirect';
import { AppLayout } from '../components/layout/AppLayout';

// Auth
import Login from '../pages/auth/Login';

// Employee
import EmployeeDashboard from '../pages/employee/EmployeeDashboard';
import MyGoals from '../pages/employee/MyGoals';
import CreateGoal from '../pages/employee/CreateGoal';
import QuarterlyUpdate from '../pages/employee/QuarterlyUpdate';
import TemplateLibrary from '../pages/employee/TemplateLibrary';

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
import ProductPage from '../pages/shared/ProductPage';

const router = createBrowserRouter([
  { path: '/', element: <ProductPage /> },
  { path: '/login', element: <Login /> },
  { path: '/unauthorized', element: <Unauthorized /> },

  // Employee routes
  {
    element: <ProtectedRoute allowedRoles={['employee']}><AppLayout /></ProtectedRoute>,
    children: [
      { path: '/employee/dashboard', element: <EmployeeDashboard /> },
      { path: '/employee/goals', element: <MyGoals /> },
      { path: '/employee/goals/create', element: <CreateGoal /> },
      { path: '/employee/quarterly-update', element: <QuarterlyUpdate /> },
      { path: '/employee/templates', element: <TemplateLibrary /> },
    ]
  },

  // Manager routes
  {
    element: <ProtectedRoute allowedRoles={['manager']}><AppLayout /></ProtectedRoute>,
    children: [
      { path: '/manager/dashboard', element: <ManagerDashboard /> },
      { path: '/manager/team-goals', element: <TeamGoals /> },
      { path: '/manager/approvals', element: <ApprovalQueue /> },
      { path: '/manager/checkins', element: <CheckInModule /> },
      { path: '/manager/triage', element: <TriageMode /> },
    ]
  },

  // Admin routes
  {
    element: <ProtectedRoute allowedRoles={['admin']}><AppLayout /></ProtectedRoute>,
    children: [
      { path: '/admin/dashboard', element: <AdminDashboard /> },
      { path: '/admin/cycles', element: <CycleConfig /> },
      { path: '/admin/users', element: <OrgManagement /> },
      { path: '/admin/audit', element: <AuditLogs /> },
      { path: '/admin/reports', element: <Reports /> },
      { path: '/admin/shared-goals', element: <SharedGoalPush /> },
      { path: '/admin/unlock', element: <GoalUnlocker /> },
    ]
  },

  { path: '*', element: <NotFound /> },
]);

export default router;

