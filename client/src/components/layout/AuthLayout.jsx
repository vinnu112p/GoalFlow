import { Moon, Sun } from 'lucide-react';
import useUIStore from '../../store/uiStore';
import { Logo } from '../ui/Logo';

const FEATURES = [
  'Cycle-based goal planning with weightage checks',
  'Manager approval queue with comments and triage',
  'Quarterly check-ins, heatmaps, and at-risk radar',
  'Append-only audit log for every status change',
];

export const AuthLayout = ({ children }) => {
  const { darkMode, toggleDarkMode } = useUIStore();

  return (
    <div
      className="relative min-h-screen transition-colors duration-200"
      style={{ background: 'var(--color-bg)', color: 'var(--color-text-primary)' }}
    >
      {/* Theme toggle */}
      <button
        type="button"
        onClick={toggleDarkMode}
        className="absolute top-6 right-6 z-20 w-9 h-9 rounded-lg flex items-center justify-center transition-colors duration-150"
        style={{
          border: '1px solid var(--color-border-strong)',
          background: 'var(--color-surface)',
          color: 'var(--color-text-secondary)',
        }}
        aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        {darkMode ? <Sun size={16} strokeWidth={1.5} aria-hidden="true" /> : <Moon size={16} strokeWidth={1.5} aria-hidden="true" />}
      </button>

      <main className="min-h-screen flex">
        {/* Left — calm editorial context */}
        <div
          className="hidden lg:flex lg:w-[48%] xl:w-[50%] flex-col justify-between p-12"
          style={{
            background: 'var(--color-sidebar-bg)',
            borderRight: '1px solid var(--color-border)',
          }}
        >
          <Logo size={26} />

          <div className="max-w-md space-y-6">
            <p
              className="text-4xl xl:text-[42px] leading-[1.12] tracking-[-0.025em] font-medium"
              style={{ color: 'var(--color-text-primary)' }}
            >
              Clear goals, reviewed in the same cycle they’re set.
            </p>
            <p
              className="text-[15px] leading-relaxed"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              One workspace for quarterly goal sheets, manager approvals,
              check-ins, and org reporting.
            </p>

            <ul className="pt-2 space-y-3">
              {FEATURES.map((text) => (
                <li
                  key={text}
                  className="flex items-start gap-3 text-sm"
                  style={{ color: 'var(--color-text-secondary)' }}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                    style={{ background: 'var(--color-primary)' }}
                    aria-hidden="true"
                  />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
            GoalFlow · Quarterly OKR workspace
          </p>
        </div>

        {/* Right — clean sign-in card */}
        <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
          <div className="w-full max-w-md">
            <div className="flex lg:hidden justify-center mb-10">
              <Logo size={26} />
            </div>

            <div className="card p-8">
              {children}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
