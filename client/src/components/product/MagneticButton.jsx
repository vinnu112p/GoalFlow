import { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Wraps a button/anchor with cursor-proximity "magnetic" hover translate.
 * Falls back to a static element when the user prefers reduced motion.
 */
export default function MagneticButton({ as = 'button', strength = 0.35, hoverScale = 1.02, className = '', children, ...props }) {
  const ref = useRef(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const shouldReduceMotion = useReducedMotion();
  const MotionTag = motion[as] || motion.button;

  const handleMouseMove = (e) => {
    if (shouldReduceMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * strength;
    const y = (e.clientY - rect.top - rect.height / 2) * strength;
    setOffset({ x: Math.max(-10, Math.min(10, x)), y: Math.max(-10, Math.min(10, y)) });
  };

  const handleMouseLeave = () => setOffset({ x: 0, y: 0 });

  return (
    <MotionTag
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ x: offset.x, y: offset.y }}
      whileHover={shouldReduceMotion ? undefined : { scale: hoverScale }}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 150, damping: 15 }}
      className={className}
      {...props}
    >
      {children}
    </MotionTag>
  );
}
