import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import ProductPage from '../pages/shared/ProductPage';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

const RouteFallback = () => (
  <div
    className="min-h-screen flex items-center justify-center"
    style={{ background: 'var(--color-bg)' }}
  >
    <LoadingSpinner size="lg" />
  </div>
);

const withSuspense = (Component) => (
  <Suspense fallback={<RouteFallback />}>
    <Component />
  </Suspense>
);

// Layout (lazy so landing page skips Sidebar, Header, avatars, and Socket.io)
const AppLayout = lazy(() =>
  import('../components/layout/AppLayout').then((m) => ({ default: m.AppLayout }))
);

// Auth
const Login = lazy(() => import('../pages/auth/Login'));

// Employee
const EmployeeDashboard = lazy(() => import('../pages/employee/EmployeeDashboard'));
const MyGoals = lazy(() => import('../pages/employee/MyGoals'));
const CreateGoal = lazy(() => import('../pages/employee/CreateGoal'));
const QuarterlyUpdate = lazy(() => import('../pages/employee/QuarterlyUpdate'));
const TemplateLibrary = lazy(() => import('../pages/employee/TemplateLibrary'));

// Manager
const ManagerDashboard = lazy(() => import('../pages/manager/ManagerDashboard'));
const TeamGoals = lazy(() => import('../pages/manager/TeamGoals'));
const ApprovalQueue = lazy(() => import('../pages/manager/ApprovalQueue'));
const CheckInModule = lazy(() => import('../pages/manager/CheckInModule'));
const TriageMode = lazy(() => import('../pages/manager/TriageMode'));

// Admin
const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'));
const CycleConfig = lazy(() => import('../pages/admin/CycleConfig'));
const OrgManagement = lazy(() => import('../pages/admin/OrgManagement'));
const AuditLogs = lazy(() => import('../pages/admin/AuditLogs'));
const Reports = lazy(() => import('../pages/admin/Reports'));
const SharedGoalPush = lazy(() => import('../pages/admin/SharedGoalPush'));
const GoalUnlocker = lazy(() => import('../pages/admin/GoalUnlocker'));

// Shared
const NotFound = lazy(() => import('../pages/shared/NotFound'));
const Unauthorized = lazy(() => import('../pages/shared/Unauthorized'));

const router = createBrowserRouter([
  { path: '/', element: <ProductPage /> },
  { path: '/login', element: withSuspense(Login) },
  { path: '/unauthorized', element: withSuspense(Unauthorized) },

  // Employee routes
  {
    element: (
      <ProtectedRoute allowedRoles={['employee']}>
        {withSuspense(AppLayout)}
      </ProtectedRoute>
    ),
    children: [
      { path: '/employee/dashboard', element: withSuspense(EmployeeDashboard) },
      { path: '/employee/goals', element: withSuspense(MyGoals) },
      { path: '/employee/goals/create', element: withSuspense(CreateGoal) },
      { path: '/employee/quarterly-update', element: withSuspense(QuarterlyUpdate) },
      { path: '/employee/templates', element: withSuspense(TemplateLibrary) },
    ],
  },

  // Manager routes
  {
    element: (
      <ProtectedRoute allowedRoles={['manager']}>
        {withSuspense(AppLayout)}
      </ProtectedRoute>
    ),
    children: [
      { path: '/manager/dashboard', element: withSuspense(ManagerDashboard) },
      { path: '/manager/team-goals', element: withSuspense(TeamGoals) },
      { path: '/manager/approvals', element: withSuspense(ApprovalQueue) },
      { path: '/manager/checkins', element: withSuspense(CheckInModule) },
      { path: '/manager/triage', element: withSuspense(TriageMode) },
    ],
  },

  // Admin routes
  {
    element: (
      <ProtectedRoute allowedRoles={['admin']}>
        {withSuspense(AppLayout)}
      </ProtectedRoute>
    ),
    children: [
      { path: '/admin/dashboard', element: withSuspense(AdminDashboard) },
      { path: '/admin/cycles', element: withSuspense(CycleConfig) },
      { path: '/admin/users', element: withSuspense(OrgManagement) },
      { path: '/admin/audit', element: withSuspense(AuditLogs) },
      { path: '/admin/reports', element: withSuspense(Reports) },
      { path: '/admin/shared-goals', element: withSuspense(SharedGoalPush) },
      { path: '/admin/unlock', element: withSuspense(GoalUnlocker) },
    ],
  },

  { path: '*', element: withSuspense(NotFound) },
]);

export default router;

