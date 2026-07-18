/**
 * GoalFlow brand logo.
 *
 * The mark: a violet→indigo tile with an orbit arc sweeping into a center
 * dot — the "flow" converging on the "goal". Works from 16px favicons up.
 *
 * <LogoMark />  — icon tile only (collapsed sidebar, favicon-scale uses)
 * <Logo />      — mark + "GoalFlow" wordmark (theme-aware via CSS tokens)
 */

export const LogoMark = ({ size = 36, className = '' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`shrink-0 ${className}`}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="gf-tile" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#8B5CF6" />
        <stop offset="1" stopColor="#6366F1" />
      </linearGradient>
    </defs>
    <rect width="64" height="64" rx="16" fill="url(#gf-tile)" />
    {/* Orbit arc — full circle with a gap, rotated so the opening sits top-right */}
    <circle
      cx="32"
      cy="32"
      r="14"
      stroke="#fff"
      strokeWidth="5"
      strokeLinecap="round"
      strokeDasharray="68 20"
      transform="rotate(-55 32 32)"
    />
    {/* The goal */}
    <circle cx="32" cy="32" r="5.5" fill="#fff" />
    {/* Flow dot entering through the gap */}
    <circle cx="50" cy="17" r="3.5" fill="#fff" fillOpacity="0.85" />
  </svg>
);

export const Logo = ({ size = 32, withWordmark = true, wordmarkClassName = '', className = '' }) => (
  <div className={`flex items-center gap-2.5 ${className}`}>
    <LogoMark size={size} />
    {withWordmark && (
      <span
        className={`font-extrabold tracking-tight leading-none ${wordmarkClassName}`}
        style={{
          color: 'var(--color-text-primary)',
          fontSize: Math.round(size * 0.62),
        }}
      >
        GoalFlow
      </span>
    )}
  </div>
);

export default Logo;
