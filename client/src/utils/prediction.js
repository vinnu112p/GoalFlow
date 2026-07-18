import { TrendingUp, AlertTriangle, TrendingDown } from 'lucide-react';
export const QUARTER_NUMBER = { Q1: 1, Q2: 2, Q3: 3, Q4: 4 };

export const predictProgress = ({ uom, target, achievements }) => {
  if (!achievements || achievements.length === 0) return null;

  const latest = achievements.reduce((a, b) =>
    (QUARTER_NUMBER[a.quarter] || 0) > (QUARTER_NUMBER[b.quarter] || 0) ? a : b
  );

  const qNum = QUARTER_NUMBER[latest.quarter];
  if (!qNum) return null;

  if (uom === 'numeric_min') {
    const predictedActual = (latest.actual / qNum) * 4;
    const score = Math.min((predictedActual / target) * 100, 100);
    return { score: Math.round(score), quarter: latest.quarter };
  }

  if (uom === 'numeric_max') {
    const predictedActual = (latest.actual / qNum) * 4;
    const score = Math.min((target / predictedActual) * 100, 100);
    return { score: Math.round(score), quarter: latest.quarter };
  }

  if (uom === 'zero') {
    const score = latest.actual === 0 ? 100 : Math.max(0, 100 - latest.actual * 20);
    return { score: Math.round(score), quarter: latest.quarter };
  }

  if (uom === 'timeline') {
    const isOverdue = new Date() > new Date(latest.actualDate || latest.targetDate);
    return { score: isOverdue ? 50 : 90, quarter: latest.quarter, isTimeline: true };
  }

  return null;
};

export const getPredictionLabel = (score) => {
  if (score >= 90) return { label: 'On track', color: 'text-success', bg: 'bg-emerald-50', icon: TrendingUp };
  if (score >= 70) return { label: 'Needs attention', color: 'text-warning', bg: 'bg-amber-50', icon: AlertTriangle };
  return { label: 'At risk', color: 'text-danger', bg: 'bg-red-50', icon: TrendingDown };
};
