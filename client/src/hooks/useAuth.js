import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuthStore from '../store/authStore';
import { authService } from '../services/auth.service';

const useAuth = () => {
  const { user, token, isAuthenticated, setAuth, logout: storeLogout } = useAuthStore();
  const navigate = useNavigate();

  const login = useCallback(async (email, password) => {
    const res = await authService.login(email, password);
    const { user, token } = res.data.data;
    setAuth(user, token);
    return user;
  }, [setAuth]);

  const logout = useCallback(async () => {
    try { await authService.logout(); } catch (_) {}
    storeLogout();
    navigate('/login');
    toast.success('Logged out successfully');
  }, [storeLogout, navigate]);

  return { user, token, isAuthenticated, login, logout };
};

export default useAuth;
