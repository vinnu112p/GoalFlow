import { ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="card p-3 text-xs" style={{ minWidth: 160 }}>
        <p className="font-bold mb-2" style={{ color: 'var(--color-text-primary)' }}>{label}</p>
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-4">
            <span style={{ color: 'var(--color-primary)' }}>Avg Score</span>
            <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>{data.avgScore}%</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span style={{ color: 'var(--color-success)' }}>Completed</span>
            <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>{data.goalsCompleted} / {data.goalsTotal}</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export const CycleHistoryChart = ({ data = [] }) => {
  if (!data.length) return (
    <div className="flex items-center justify-center h-40 text-sm" style={{ color: 'var(--color-text-muted)' }}>
      No cycle history available
    </div>
  );

  return (
    <ResponsiveContainer width="100%" height={240}>
      <ComposedChart data={data} margin={{ top: 10, right: 20, left: -10, bottom: 5 }}>
        <defs>
          <filter id="com-shadow" x="-10%" y="-10%" width="120%" height="125%">
            <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#000000" floodOpacity="0.18" />
          </filter>
          <linearGradient id="bar-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--color-primary)" />
            <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0.25} />
          </linearGradient>
          <linearGradient id="success-line-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--color-success)" />
            <stop offset="100%" stopColor="var(--color-success)" stopOpacity={0.8} />
          </linearGradient>
        </defs>
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="var(--color-border)"
          vertical={false}
        />
        <XAxis
          dataKey="cycleName"
          tick={{ fontSize: 11, fill: 'var(--color-text-muted)', fontWeight: 500 }}
          axisLine={false}
          tickLine={false}
        />
        {/* Left Y-Axis for Avg Score */}
        <YAxis
          yAxisId="left"
          domain={[0, 100]}
          tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }}
          tickFormatter={(v) => `${v}%`}
          axisLine={false}
          tickLine={false}
        />
        {/* Right Y-Axis for Goals Count */}
        <YAxis
          yAxisId="right"
          orientation="right"
          tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          wrapperStyle={{ fontSize: 11, color: 'var(--color-text-secondary)', paddingTop: 12 }}
        />
        {/* Bar representing Avg Score */}
        <Bar
          yAxisId="left"
          dataKey="avgScore"
          name="Avg Score"
          fill="url(#bar-grad)"
          radius={[6, 6, 0, 0]}
          maxBarSize={40}
          filter="url(#com-shadow)"
        />
        {/* Line representing Goals Completed */}
        <Line
          yAxisId="right"
          type="monotone"
          dataKey="goalsCompleted"
          name="Goals Completed"
          stroke="url(#success-line-grad)"
          strokeWidth={3}
          filter="url(#com-shadow)"
          dot={{ r: 4.5, fill: 'var(--color-success)', strokeWidth: 0 }}
          activeDot={{ r: 7, fill: 'var(--color-success)', strokeWidth: 0 }}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
};
export default CycleHistoryChart;
