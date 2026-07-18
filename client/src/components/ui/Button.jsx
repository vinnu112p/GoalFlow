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
    primary:   'text-white hover:opacity-90 hover:-translate-y-px shadow-sm hover:shadow-md',
    secondary: 'hover:-translate-y-px hover:border-[var(--color-primary)]',
    danger:    'text-white hover:opacity-90 hover:-translate-y-px',
    ghost:     'hover:scale-100',
    success:   'text-white hover:opacity-90 hover:-translate-y-px',
    premium:   'text-white hover:-translate-y-px',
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
          background: 'var(--color-primary)',
          boxShadow: '0 2px 8px var(--color-primary-glow)',
        };
      case 'secondary':
        return {
          background: 'var(--color-surface)',
          color: 'var(--color-text-primary)',
          border: '1.5px solid var(--color-border-strong)',
        };
      case 'danger':
        return { background: 'var(--color-danger)' };
      case 'ghost':
        return {
          color: 'var(--color-text-secondary)',
          background: 'transparent',
          // hover handled in CSS
        };
      case 'success':
        return { background: 'var(--color-success)' };
      case 'premium':
        return {
          background: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)',
          boxShadow: '0 4px 16px rgba(139,92,246,0.25)',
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
