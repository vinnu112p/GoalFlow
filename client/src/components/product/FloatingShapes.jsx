/**
 * Decorative CSS-3D background objects for the product page.
 * Pure CSS transforms — no WebGL, no extra dependencies, GPU-cheap.
 * Always pointer-events-none and aria-hidden; static when spin=false
 * (reduced motion).
 */

export function WireCube({ size = 100, darkMode, spin = true, duration = 28, className = '', style }) {
  const half = size / 2;
  const stroke = darkMode ? 'rgba(139,92,246,0.30)' : 'rgba(124,58,237,0.28)';
  const fill = darkMode ? 'rgba(139,92,246,0.045)' : 'rgba(124,58,237,0.035)';
  const face = {
    position: 'absolute',
    inset: 0,
    border: `1px solid ${stroke}`,
    background: fill,
    borderRadius: 8,
  };
  const faces = [
    'rotateY(0deg)', 'rotateY(90deg)', 'rotateY(180deg)', 'rotateY(270deg)',
    'rotateX(90deg)', 'rotateX(-90deg)',
  ];
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none ${className}`}
      style={{ perspective: 800, ...style }}
    >
      <div
        style={{
          width: size,
          height: size,
          position: 'relative',
          transformStyle: 'preserve-3d',
          transform: 'rotateX(-18deg) rotateY(32deg)',
          animation: spin ? `gf-spin-3d ${duration}s linear infinite` : 'none',
        }}
      >
        {faces.map((t) => (
          <div key={t} style={{ ...face, transform: `${t} translateZ(${half}px)` }} />
        ))}
      </div>
    </div>
  );
}

export function OrbitRings({ size = 110, darkMode, spin = true, duration = 34, className = '', style }) {
  const stroke = darkMode ? 'rgba(139,92,246,0.32)' : 'rgba(124,58,237,0.30)';
  const strokeAlt = darkMode ? 'rgba(34,211,238,0.22)' : 'rgba(6,182,212,0.24)';
  const ring = (transform, color) => ({
    position: 'absolute',
    inset: 0,
    borderRadius: '50%',
    border: `1px solid ${color}`,
    transform,
  });
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none ${className}`}
      style={{ perspective: 800, ...style }}
    >
      <div
        style={{
          width: size,
          height: size,
          position: 'relative',
          transformStyle: 'preserve-3d',
          transform: 'rotateX(62deg)',
          animation: spin ? `gf-spin-3d-flat ${duration}s linear infinite` : 'none',
        }}
      >
        <div style={ring('rotateX(0deg)', stroke)} />
        <div style={ring('rotateX(75deg) rotateY(20deg)', strokeAlt)} />
        <div style={ring('rotateX(75deg) rotateY(-55deg)', stroke)} />
        {/* the goal — echoes the logo mark */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: size * 0.09,
            height: size * 0.09,
            marginLeft: -(size * 0.045),
            marginTop: -(size * 0.045),
            borderRadius: '50%',
            background: darkMode ? 'rgba(167,139,250,0.55)' : 'rgba(124,58,237,0.45)',
          }}
        />
      </div>
    </div>
  );
}
