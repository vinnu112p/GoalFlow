import { Navigate } from 'react-router-dom';
import useAuthStore from '../store/authStore';

const ROLE_HOME = {
  employee: '/employee/dashboard',
  manager: '/manager/dashboard',
  admin: '/admin/dashboard',
};

const RoleRedirect = () => {
  const { user, isAuthenticated } = useAuthStore();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={ROLE_HOME[user?.role] || '/login'} replace />;
};

export default RoleRedirect;
