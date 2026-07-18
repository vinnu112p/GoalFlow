import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const COLORS = ['#8B5CF6', '#06B6D4', '#10B981', '#F59E0B', '#6366F1', '#F43F5E', '#FBBF24', '#14B8A6'];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div className="card p-3 text-xs">
        <p className="font-semibold mb-1" style={{ color: payload[0].payload.fill }}>
          {payload[0].name}
        </p>
        <p style={{ color: 'var(--color-text-primary)' }}>
          <strong>{payload[0].value}</strong> goals
        </p>
      </div>
    );
  }
  return null;
};

export const ThrustAreaChart = ({ goals = [] }) => {
  const counts = goals.reduce((acc, g) => {
    acc[g.thrustArea] = (acc[g.thrustArea] || 0) + 1;
    return acc;
  }, {});

  const data = Object.entries(counts).map(([name, value]) => ({ name, value }));

  if (!data.length) return (
    <div className="flex items-center justify-center h-40 text-sm" style={{ color: 'var(--color-text-muted)' }}>
      No data available
    </div>
  );

  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <defs>
          <filter id="pie-shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="2" dy="5" stdDeviation="5" floodColor="#000000" floodOpacity="0.2" />
          </filter>
          {COLORS.map((color, idx) => (
            <linearGradient key={idx} id={`pie-grad-${idx}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={color} />
              <stop offset="100%" stopColor={color} stopOpacity={0.65} />
            </linearGradient>
          ))}
        </defs>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={58}
          outerRadius={88}
          paddingAngle={4}
          dataKey="value"
          strokeWidth={0}
          filter="url(#pie-shadow)"
        >
          {data.map((_, i) => (
            <Cell key={i} fill={`url(#pie-grad-${i % COLORS.length})`} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend
          wrapperStyle={{ fontSize: 11, color: 'var(--color-text-secondary)' }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
};
