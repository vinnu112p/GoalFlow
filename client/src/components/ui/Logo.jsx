/**
 * GoalFlow brand logo.
 *
 * The mark: three stepped horizontal bars moving upward and to the right —
 * work in flow advancing toward the active goal bar in the brand accent.
 * Pure flat vector geometry; scales cleanly from 16px favicons to 512px+.
 */

export const LogoMark = ({ size = 28, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`shrink-0 ${className}`}
    aria-hidden="true"
  >
    <rect x="13" y="5.5" width="14.5" height="5" rx="2.5" style={{ fill: 'var(--color-primary, #1D4ED8)' }} />
    <rect x="8.5" y="13.5" width="14.5" height="5" rx="2.5" fill="currentColor" />
    <rect x="4.5" y="21.5" width="13.5" height="5" rx="2.5" fill="currentColor" fillOpacity="0.45" />
  </svg>
);

export const Logo = ({ size = 28, withWordmark = true, wordmarkClassName = '', className = '' }) => (
  <span
    className={`inline-flex items-center gap-2 ${className}`}
    style={{ color: 'var(--color-text-primary)' }}
  >
    <LogoMark size={size} />
    {withWordmark && (
      <span
        className={`font-semibold tracking-[-0.02em] leading-none ${wordmarkClassName}`}
        style={{
          color: 'var(--color-text-primary)',
          fontSize: Math.max(15, Math.round(size * 0.62)),
        }}
      >
        GoalFlow
      </span>
    )}
  </span>
);

export default Logo;
