import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, ArrowRight, ShieldCheck, Users, User } from 'lucide-react';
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
  { role: 'Admin',    email: 'admin@goalflow.com',    password: 'Admin@123',    icon: ShieldCheck },
  { role: 'Manager',  email: 'manager@goalflow.com',  password: 'Manager@123',  icon: Users },
  { role: 'Employee', email: 'employee@goalflow.com', password: 'Employee@123', icon: User },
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
      const params = new URLSearchParams(location.search);
      const redirectTo = params.get('redirect');
      navigate(redirectTo || ROLE_HOME[user.role], { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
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
      {/* Header */}
      <div className="mb-7">
        <h1 className="text-2xl font-bold mb-1.5" style={{ color: 'var(--color-text-primary)' }}>
          Sign in
        </h1>
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
          Access your GoalFlow workspace
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label htmlFor="login-email" className="label">Email address</label>
          <input
            id="login-email"
            {...register('email', { required: 'Email is required' })}
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            className="input-field"
          />
          {errors.email && <p className="error-text">{errors.email.message}</p>}
        </div>

        <div>
          <label htmlFor="login-password" className="label">Password</label>
          <div className="relative">
            <input
              id="login-password"
              {...register('password', { required: 'Password is required' })}
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="••••••••"
              className="input-field pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-lg
                         flex items-center justify-center transition-colors duration-150"
              style={{ color: 'var(--color-text-muted)' }}
            >
              {showPassword ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
            </button>
          </div>
          {errors.password && <p className="error-text">{errors.password.message}</p>}
        </div>

        <Button
          type="submit"
          loading={loading}
          className="w-full mt-2"
          size="lg"
        >
          Sign in
          <ArrowRight size={15} />
        </Button>
      </form>

      {/* Demo credentials */}
      <div className="mt-7 pt-6" style={{ borderTop: '1px solid var(--color-border)' }}>
        <p className="text-xs text-center mb-3 font-medium"
          style={{ color: 'var(--color-text-muted)' }}>
          Demo accounts — select a role to fill credentials
        </p>
        <div className="grid grid-cols-3 gap-2">
          {DEMO_CREDS.map((c) => {
            const Icon = c.icon;
            return (
              <button
                key={c.role}
                type="button"
                onClick={() => fillDemo(c)}
                className="flex flex-col items-center gap-1.5 text-xs py-3 px-2 rounded-lg font-medium
                           transition-colors duration-150 hover:opacity-85"
                style={{
                  background: 'var(--color-surface-2)',
                  border: '1px solid var(--color-border)',
                  color: 'var(--color-text-primary)',
                }}
              >
                <Icon size={16} strokeWidth={1.5} style={{ color: 'var(--color-text-secondary)' }} aria-hidden="true" />
                {c.role}
              </button>
            );
          })}
        </div>
      </div>
    </AuthLayout>
  );
}
