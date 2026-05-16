import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import toast from 'react-hot-toast';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Button } from '../../components/ui/Button';
import useAuthStore from '../../store/authStore';
import { authService } from '../../services/auth.service';

const ROLE_HOME = {
  employee: '/employee/dashboard',
  manager:  '/manager/dashboard',
  admin:    '/admin/dashboard',
};

const DEMO_CREDS = [
  { role: 'Admin',    email: 'admin@goalflow.com',    password: 'Admin@123' },
  { role: 'Manager',  email: 'manager@goalflow.com',  password: 'Manager@123' },
  { role: 'Employee', email: 'employee@goalflow.com', password: 'Employee@123' },
];

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const { register, handleSubmit, setValue, formState: { errors } } = useForm();

  const onSubmit = async ({ email, password }) => {
    setLoading(true);
    try {
      const res = await authService.login(email, password);
      const { user, token } = res.data.data;
      setAuth(user, token);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      const from = location.state?.from?.pathname || ROLE_HOME[user.role];
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (cred) => {
    setValue('email', cred.email);
    setValue('password', cred.password);
  };

  return (
    <AuthLayout>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Sign in</h1>
        <p className="text-sm text-gray-500 mb-6">Access your GoalFlow workspace</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Email address</label>
            <input
              {...register('email', { required: 'Email is required' })}
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              className="input-field"
            />
            {errors.email && <p className="error-text">{errors.email.message}</p>}
          </div>

          <div>
            <label className="label">Password</label>
            <div className="relative">
              <input
                {...register('password', { required: 'Password is required' })}
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="••••••••"
                className="input-field pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && <p className="error-text">{errors.password.message}</p>}
          </div>

          <Button type="submit" loading={loading} className="w-full" size="lg">
            <LogIn size={16} />
            Sign in
          </Button>
        </form>

        {/* Demo credentials */}
        <div className="mt-6 pt-5 border-t border-gray-100">
          <p className="text-xs text-gray-400 text-center mb-3">Demo credentials — click to fill</p>
          <div className="grid grid-cols-3 gap-2">
            {DEMO_CREDS.map((c) => (
              <button
                key={c.role}
                type="button"
                onClick={() => fillDemo(c)}
                className="text-xs py-2 px-3 rounded-lg border border-gray-200 text-gray-600 hover:border-primary hover:text-primary hover:bg-primary-light transition-all"
              >
                {c.role}
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </AuthLayout>
  );
}
