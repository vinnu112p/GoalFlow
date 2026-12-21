export const LoadingSpinner = ({ size = 'md', className = '' }) => {
  const sizes = {
    sm: 'w-3.5 h-3.5 border-[2px]',
    md: 'w-5 h-5 border-[2.5px]',
    lg: 'w-8 h-8 border-[3px]',
    xl: 'w-12 h-12 border-[3.5px]',
  };

  return (
    <div
      role="status"
      aria-label="Loading"
      className={`${sizes[size]} rounded-full animate-spin ${className}`}
      style={{
        borderColor: 'var(--color-border-strong)',
        borderTopColor: 'var(--color-primary)',
      }}
    />
  );
};

// Skeleton shimmer component
export const Skeleton = ({ className = '', height = 'h-4', width = 'w-full' }) => (
  <div className={`skeleton ${height} ${width} ${className}`} />
);

// Card skeleton
export const CardSkeleton = () => (
  <div className="card p-5 space-y-4">
    <div className="flex items-center gap-3">
      <Skeleton height="h-10" width="w-10" className="rounded-xl" />
      <div className="flex-1 space-y-2">
        <Skeleton height="h-3" width="w-24" />
        <Skeleton height="h-5" width="w-16" />
      </div>
    </div>
    <Skeleton height="h-2" />
  </div>
);
