import { LoadingSpinner } from './LoadingSpinner';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  ...props
}) => {
  const base = 'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-200 cursor-pointer select-none disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 active:scale-[0.98]';

  const variants = {
    primary:   'hover:opacity-90',
    secondary: 'hover:opacity-90',
    danger:    'text-white hover:opacity-90',
    ghost:     '',
    success:   'text-white hover:opacity-90',
    premium:   'hover:opacity-90',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-5 py-3 text-sm',
  };

  const getStyle = () => {
    switch (variant) {
      case 'primary':
        return {
          background: 'var(--color-text-primary)',
          color: 'var(--color-bg)',
        };
      case 'secondary':
        return {
          background: 'var(--color-surface)',
          color: 'var(--color-text-primary)',
          border: '1px solid var(--color-border-strong)',
        };
      case 'danger':
        return { background: 'var(--color-danger)' };
      case 'ghost':
        return {
          color: 'var(--color-text-secondary)',
          background: 'transparent',
        };
      case 'success':
        return { background: 'var(--color-success)' };
      case 'premium':
        return {
          background: 'var(--color-primary)',
          color: '#FFFFFF',
        };
      default:
        return {};
    }
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${variant === 'ghost' ? 'hover:bg-[var(--color-surface-2)]' : ''} ${className}`}
      style={getStyle()}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <LoadingSpinner size="sm" />}
      {children}
    </button>
  );
};
