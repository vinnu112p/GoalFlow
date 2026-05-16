export const Card = ({ children, className = '', hover = false, onClick, ...props }) => (
  <div
    className={`card ${hover ? 'card-hover cursor-pointer' : ''} ${className}`}
    onClick={onClick}
    {...props}
  >
    {children}
  </div>
);

export const CardHeader = ({ children, className = '' }) => (
  <div
    className={`px-6 py-4 ${className}`}
    style={{ borderBottom: '1px solid var(--color-border)' }}
  >
    {children}
  </div>
);

export const CardBody = ({ children, className = '' }) => (
  <div className={`px-6 py-4 ${className}`}>{children}</div>
);
