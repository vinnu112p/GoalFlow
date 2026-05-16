export const Card = ({ children, className = '', hover = false, ...props }) => (
  <div
    className={`bg-white rounded-xl border border-gray-100 shadow-sm ${hover ? 'hover:shadow-md transition-shadow duration-200 cursor-pointer' : ''} ${className}`}
    {...props}
  >
    {children}
  </div>
);

export const CardHeader = ({ children, className = '' }) => (
  <div className={`px-6 py-4 border-b border-gray-100 ${className}`}>{children}</div>
);

export const CardBody = ({ children, className = '' }) => (
  <div className={`px-6 py-4 ${className}`}>{children}</div>
);
