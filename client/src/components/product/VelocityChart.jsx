import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

const ANALYTICS_DATA = [
  { name: 'W1', score: 32, target: 11 },
  { name: 'W2', score: 40, target: 22 },
  { name: 'W3', score: 38, target: 33 },
  { name: 'W4', score: 55, target: 44 },
  { name: 'W5', score: 62, target: 56 },
  { name: 'W6', score: 58, target: 67 },
  { name: 'W7', score: 74, target: 78 },
  { name: 'W8', score: 85, target: 89 },
  { name: 'W9', score: 92, target: 100 },
];

export default function VelocityChart({ darkMode, animate = true }) {
  const accent = darkMode ? '#60A5FA' : '#1D4ED8';
  const baseline = darkMode ? '#525660' : '#A1A1AA';
  const grid = darkMode ? 'rgba(244,244,245,0.06)' : 'rgba(23,23,23,0.06)';
  const axis = darkMode ? '#8B919E' : '#66666E';

  return (
    <ResponsiveContainer width="100%" height={296}>
      <AreaChart data={ANALYTICS_DATA} margin={{ top: 12, right: 12, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="gfVelocityFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accent} stopOpacity={darkMode ? 0.14 : 0.10} />
            <stop offset="100%" stopColor={accent} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke={grid} strokeDasharray="3 3" />
        <XAxis
          dataKey="name"
          stroke={axis}
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          stroke={axis}
          fontSize={12}
          tickLine={false}
          axisLine={false}
          domain={[0, 100]}
          tickFormatter={(v) => `${v}%`}
        />
        <Tooltip
          contentStyle={{
            background: darkMode ? '#17181B' : '#FFFFFF',
            borderColor: darkMode ? 'rgba(244,244,245,0.12)' : 'rgba(23,23,23,0.12)',
            borderRadius: '10px',
            fontSize: '12px',
            color: darkMode ? '#F4F4F5' : '#171717',
            boxShadow: darkMode ? '0 8px 24px rgba(0,0,0,0.4)' : '0 8px 24px rgba(0,0,0,0.06)',
          }}
        />
        <Area
          type="monotone"
          dataKey="target"
          name="Cycle pace"
          stroke={baseline}
          strokeWidth={1.5}
          strokeDasharray="4 4"
          fill="none"
          isAnimationActive={false}
        />
        <Area
          type="monotone"
          dataKey="score"
          name="Sample score"
          stroke={accent}
          strokeWidth={2}
          fillOpacity={1}
          fill="url(#gfVelocityFill)"
          isAnimationActive={animate}
          animationDuration={700}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
