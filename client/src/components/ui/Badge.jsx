export const Badge = ({ children, color = 'gray', className = '' }) => {
  const styles = {
    gray:   { bg: 'var(--color-surface-2)', color: 'var(--color-text-secondary)', border: 'var(--color-border-strong)' },
    blue:   { bg: 'var(--color-info-light)', color: 'var(--color-info)', border: 'transparent' },
    green:  { bg: 'var(--color-success-light)', color: 'var(--color-success)', border: 'transparent' },
    amber:  { bg: 'var(--color-warning-light)', color: 'var(--color-warning)', border: 'transparent' },
    red:    { bg: 'var(--color-danger-light)', color: 'var(--color-danger)', border: 'transparent' },
    indigo: { bg: 'var(--color-primary-light)', color: 'var(--color-primary)', border: 'transparent' },
    purple: { bg: 'var(--color-primary-light)', color: 'var(--color-primary)', border: 'transparent' },
  };

  const s = styles[color] || styles.gray;

  return (
    <span
      className={`badge ${className}`}
      style={{
        background: s.bg,
        color: s.color,
        border: `1px solid ${s.border}`,
      }}
    >
      {children}
    </span>
  );
};

export const StatusBadge = ({ status }) => {
  const map = {
    draft:     { label: 'Draft',     color: 'gray' },
    submitted: { label: 'Submitted', color: 'blue' },
    approved:  { label: 'Approved',  color: 'green' },
    returned:  { label: 'Returned',  color: 'amber' },
    locked:    { label: 'Locked',    color: 'gray' },
  };
  const cfg = map[status] || { label: status, color: 'gray' };
  return <Badge color={cfg.color}>{cfg.label}</Badge>;
};
