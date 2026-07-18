import { useCallback, useRef, useState } from 'react';

/**
 * Cursor-driven rotateX/rotateY tilt for a "physical" card feel.
 * Rests at { baseX, baseY } and tilts further toward the cursor while hovered.
 */
export default function useMouseTilt({ max = 6, baseX = 0, baseY = 0, disabled = false } = {}) {
  const nodeRef = useRef(null);
  const restStyle = {
    transform: `rotateX(${baseX}deg) rotateY(${baseY}deg)`,
    transition: 'transform 0.6s cubic-bezier(0.22, 1, 0.36, 1)',
  };
  const [style, setStyle] = useState(restStyle);

  const setRef = useCallback((node) => {
    nodeRef.current = node;
  }, []);

  const onMouseMove = useCallback(
    (e) => {
      if (disabled || !nodeRef.current) return;
      const rect = nodeRef.current.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rotateY = baseY + (px - 0.5) * 2 * max;
      const rotateX = baseX - (py - 0.5) * 2 * max;
      setStyle({ transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`, transition: 'transform 0.15s ease-out' });
    },
    [max, baseX, baseY, disabled]
  );

  const onMouseLeave = useCallback(() => {
    if (disabled) return;
    setStyle(restStyle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [disabled, baseX, baseY, max]);

  return { setRef, style, onMouseMove, onMouseLeave };
}
