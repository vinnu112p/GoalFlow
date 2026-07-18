import { useEffect, useRef } from 'react';
import { useInView, useReducedMotion, animate } from 'framer-motion';

/**
 * Animates a number from 0 to `end` the first time it scrolls into view.
 * Renders `${prefix}${formatted}${suffix}` (e.g. "<100ms", "4,200+", "98.4%").
 */
export default function CountUp({ end, decimals = 0, prefix = '', suffix = '', duration = 1.6, className = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const prefersReducedMotion = useReducedMotion();

  const format = (v) =>
    `${prefix}${v.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}${suffix}`;

  useEffect(() => {
    if (!inView || !ref.current) return undefined;
    if (prefersReducedMotion) {
      ref.current.textContent = format(end);
      return undefined;
    }
    const controls = animate(0, end, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = format(v);
      },
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, end, decimals, prefix, suffix, duration, prefersReducedMotion]);

  return <span ref={ref} className={className}>{format(0)}</span>;
}
