import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

export const ProgressRing = ({ percent = 0, size = 64, strokeWidth = 6, color = '#4F46E5', label = '' }) => {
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

  const getColor = () => {
    if (percent >= 80) return '#10B981';
    if (percent >= 50) return '#F59E0B';
    return '#EF4444';
  };

  const ringColor = color === 'auto' ? getColor() : color;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E5E7EB"
          strokeWidth={strokeWidth}
        />
        {/* Progress */}
        <circle
          ref={circleRef}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={ringColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xs font-bold text-gray-800" style={{ fontSize: size < 56 ? 10 : 12 }}>
          {Math.round(percent)}%
        </span>
        {label && <span className="text-gray-400" style={{ fontSize: 9 }}>{label}</span>}
      </div>
    </div>
  );
};
