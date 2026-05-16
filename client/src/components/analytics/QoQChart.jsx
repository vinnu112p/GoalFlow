import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const COLORS = ['#4A7BFF', '#A855F7', '#06B6D4', '#FF8A5B', '#4CD964', '#FF5E5E'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="card p-3 text-xs" style={{ minWidth: 120 }}>
        <p className="font-bold mb-2" style={{ color: 'var(--color-text-primary)' }}>{label}</p>
        {payload.map((p, i) => (
          <div key={i} className="flex items-center justify-between gap-4">
            <span style={{ color: p.color }}>{p.name}</span>
            <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>{p.value}%</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export const QoQChart = ({ data = [] }) => {
  if (!data.length) return (
    <div className="flex items-center justify-center h-40 text-sm" style={{ color: 'var(--color-text-muted)' }}>
      No chart data available
    </div>
  );

  const employees = Object.keys(data[0] || {}).filter((k) => k !== 'name');

  return (
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="var(--color-border)"
          vertical={false}
        />
        <XAxis
          dataKey="name"
          tick={{ fontSize: 11, fill: 'var(--color-text-muted)', fontWeight: 500 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          domain={[0, 100]}
          tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }}
          tickFormatter={(v) => `${v}%`}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          wrapperStyle={{ fontSize: 11, color: 'var(--color-text-secondary)', paddingTop: 12 }}
        />
        {employees.map((emp, i) => (
          <Line
            key={emp}
            type="monotone"
            dataKey={emp}
            stroke={COLORS[i % COLORS.length]}
            strokeWidth={2.5}
            dot={{ r: 4, fill: COLORS[i % COLORS.length], strokeWidth: 0 }}
            activeDot={{ r: 6, strokeWidth: 0 }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
};
