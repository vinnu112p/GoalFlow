import { Moon, Sun, Target, GitBranch, BarChart3, ShieldCheck } from 'lucide-react';
import useUIStore from '../../store/uiStore';
import { Logo } from '../ui/Logo';

const FEATURES = [
  { icon: Target, text: 'Cycle-based goal planning with weightage validation' },
  { icon: GitBranch, text: 'Manager approvals with one-click triage' },
  { icon: BarChart3, text: 'Live analytics, heatmaps and at-risk radar' },
  { icon: ShieldCheck, text: 'Immutable audit trail on every action' },
];

export const AuthLayout = ({ children }) => {
  const { darkMode, toggleDarkMode } = useUIStore();

  return (
    <div className={`relative min-h-screen overflow-hidden transition-colors duration-300 ${
      darkMode ? 'bg-[#09090b]' : 'bg-[#fafaf8]'
    }`}>

      {/* ── One shared ambient background across the whole screen ── */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {darkMode ? (
          <>
            <div className="absolute -top-[25%] -left-[10%] w-[60%] h-[60%] rounded-full bg-violet-900/15 blur-[140px]" />
            <div className="absolute top-[30%] right-[-15%] w-[50%] h-[50%] rounded-full bg-indigo-900/12 blur-[130px]" />
            <div className="absolute bottom-[-15%] left-[25%] w-[45%] h-[45%] rounded-full bg-emerald-900/8 blur-[120px]" />
          </>
        ) : (
          <>
            <div className="absolute -top-[25%] -left-[10%] w-[60%] h-[60%] rounded-full bg-violet-200/40 blur-[140px]" />
            <div className="absolute top-[30%] right-[-15%] w-[50%] h-[50%] rounded-full bg-indigo-200/30 blur-[130px]" />
            <div className="absolute bottom-[-15%] left-[25%] w-[45%] h-[45%] rounded-full bg-cyan-200/25 blur-[120px]" />
          </>
        )}
      </div>
      <div className={`pointer-events-none absolute inset-0 ${
        darkMode
          ? 'bg-[radial-gradient(rgba(255,255,255,0.03)_1px,transparent_1px)]'
          : 'bg-[radial-gradient(rgba(0,0,0,0.04)_1px,transparent_1px)]'
      } bg-[size:28px_28px]`} />

      {/* Theme toggle */}
      <button
        onClick={toggleDarkMode}
        className={`absolute top-6 right-6 z-20 w-9 h-9 rounded-lg flex items-center justify-center border transition-colors duration-200 ${
          darkMode
            ? 'border-zinc-800 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900'
            : 'border-zinc-200 text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100'
        }`}
        aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        {darkMode ? <Sun size={15} /> : <Moon size={15} />}
      </button>

      <div className="relative z-10 min-h-screen flex">

        {/* ── Left — brand content (transparent, same bg) ── */}
        <div className="hidden lg:flex lg:w-1/2 xl:w-[55%] flex-col justify-between p-12">
          <Logo size={36} wordmarkClassName="text-lg" />

          <div className="max-w-md">
            <h1 className={`text-4xl xl:text-5xl leading-[1.1] tracking-tight font-extrabold ${
              darkMode ? 'text-zinc-100' : 'text-zinc-900'
            }`}>
              Align in real-time.
              <span
                className={`block mt-1 font-normal ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}
                style={{ fontFamily: "'Playfair Display', serif", fontStyle: 'italic' }}
              >
                Execute with flow.
              </span>
            </h1>
            <p className={`text-sm leading-relaxed mt-5 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
              One workspace for goal planning, approvals, quarterly check-ins and
              analytics — synced live across your whole organization.
            </p>

            <div className="mt-8 space-y-3.5">
              {FEATURES.map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                    darkMode
                      ? 'bg-zinc-900/60 border-zinc-800 text-violet-400'
                      : 'bg-white/80 border-zinc-200 text-violet-600'
                  }`}>
                    <Icon size={14} />
                  </div>
                  <span className={`text-sm ${darkMode ? 'text-zinc-300' : 'text-zinc-600'}`}>
                    {text}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <p className={`text-xs ${darkMode ? 'text-zinc-600' : 'text-zinc-400'}`}>
            GoalFlow · Role-based OKR platform
          </p>
        </div>

        {/* ── Right — form card floating on the same bg ── */}
        <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
          <div className="w-full max-w-md">
            {/* Mobile logo */}
            <div className="flex lg:hidden justify-center mb-10">
              <Logo size={34} wordmarkClassName="text-lg" />
            </div>

            <div className="card p-8">
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
