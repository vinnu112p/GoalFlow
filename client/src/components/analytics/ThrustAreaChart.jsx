import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const COLORS = ['#4A7BFF', '#A855F7', '#06B6D4', '#FF8A5B', '#4CD964', '#FF5E5E', '#FBBF24', '#14B8A6'];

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
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={85}
          paddingAngle={4}
          dataKey="value"
          strokeWidth={0}
        >
          {data.map((_, i) => (
            <Cell key={i} fill={COLORS[i % COLORS.length]} />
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
