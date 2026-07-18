import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

export const ProgressRing = ({ percent = 0, size = 64, strokeWidth = 5, color = '#8B5CF6', label = '' }) => {
  const circleRef = useRef(null);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    if (!circleRef.current) return;
    const offset = circumference - (Math.min(percent, 100) / 100) * circumference;
    gsap.fromTo(
      circleRef.current,
      { strokeDashoffset: circumference },
      { strokeDashoffset: offset, duration: 1.4, ease: 'power3.out' }
    );
  }, [percent, circumference]);

  const getAutoColor = () => {
    if (percent >= 80) return 'var(--color-success)';
    if (percent >= 50) return 'var(--color-warning)';
    return 'var(--color-danger)';
  };

  const ringColor = color === 'auto' ? getAutoColor() : color;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        {/* Track */}
        <circle
          cx={size / 2} cy={size / 2} r={radius}
          fill="none"
          stroke="var(--color-border)"
          strokeWidth={strokeWidth}
        />
        {/* Progress */}
        <circle
          ref={circleRef}
          cx={size / 2} cy={size / 2} r={radius}
          fill="none"
          stroke={ringColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-bold" style={{ fontSize: size < 52 ? 9 : 11, color: 'var(--color-text-primary)' }}>
          {Math.round(percent)}%
        </span>
        {label && <span style={{ fontSize: 8, color: 'var(--color-text-muted)' }}>{label}</span>}
      </div>
    </div>
  );
};
