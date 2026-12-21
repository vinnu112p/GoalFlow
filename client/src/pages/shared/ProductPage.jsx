import { useEffect, useState, useRef, lazy, Suspense } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight, Check, ChevronDown, Moon, Sun,
  Menu, X, Database, Server, Zap, Layers, Lock,
} from 'lucide-react';
import useUIStore from '../../store/uiStore';
import useAuthStore from '../../store/authStore';
import { Logo } from '../../components/ui/Logo';

// HeroDemo stays in its own chunk while remaining crisp and visible across viewports.
const HeroDemo = lazy(() => import('../../components/product/HeroDemo'));
// Recharts is only fetched when the visitor scrolls near the Analytics section.
const VelocityChart = lazy(() => import('../../components/product/VelocityChart'));

const NAV_LINKS = [
  { label: 'Overview', href: '#overview' },
  { label: 'Workspaces', href: '#workspaces' },
  { label: 'SMART scorer', href: '#smart-scorer' },
  { label: 'Analytics', href: '#analytics' },
  { label: 'FAQ', href: '#faq' },
];

// Grounded platform specs from the actual codebase (no fabricated user counts).
const PLATFORM_SPECS = [
  { value: '3', label: 'Role workspaces' },
  { value: '8', label: 'Weighted goals per cycle' },
  { value: '4', label: 'Quarterly check-in windows' },
  { value: '4', label: 'Unit-of-measure models' },
];

const PROBLEMS = [
  {
    index: '01',
    title: 'Set-and-forget spreadsheets',
    desc: 'Goals get written in week one and reopened in week twelve. Teams lose track of which deliverables actually moved.',
  },
  {
    index: '02',
    title: 'Blockers surface too late',
    desc: 'When work stalls, it sits inside a weekly document managers read days later instead of reaching the queue right away.',
  },
  {
    index: '03',
    title: 'Email approval chains',
    desc: 'Edits, return notes, and sign-offs scatter across threads with no single record of who approved what and when.',
  },
];

const PILLARS = [
  {
    title: 'Live Socket.io sync',
    meta: 'WebSockets',
    desc: 'Approvals, return comments, and progress updates push directly to open employee and manager sessions without a reload.',
  },
  {
    title: 'Stateless SMART checks',
    meta: 'Groq · Llama 3.1',
    desc: 'Draft objectives are scored against Specific, Measurable, Achievable, Relevant, and Time-bound criteria before submission.',
  },
  {
    title: 'Append-only audit trail',
    meta: 'MongoDB',
    desc: 'Every goal edit, approval, unlock override, and export is recorded with actor and timestamp for admin review.',
  },
];

const WORKSPACES = {
  employee: {
    label: 'Employee',
    title: 'Plan weighted goals and log progress each quarter',
    desc: 'Contributors draft up to eight weighted goals, pick from role templates, check dependencies, and submit sheets when weightage totals 100%.',
    points: [
      'Role-specific template library for faster cycle setup',
      'Dependency graph with automatic cycle detection',
      'Threaded comments on every goal check-in',
      'SMART feedback as you draft before submission',
    ],
    sheetTitle: 'My goal sheet · Q3',
    sheetMeta: 'Weightage 100%',
    rows: [
      { title: 'Cut checkout API p95 latency to 240 ms', progress: 72, status: 'Approved', tone: 'success' },
      { title: 'Add Redis caching for dashboard queries', progress: 45, status: 'Approved', tone: 'success' },
      { title: 'Document v2 goal dependency endpoints', progress: 91, status: 'Approved', tone: 'success' },
    ],
  },
  manager: {
    label: 'Manager',
    title: 'Review submissions and clear blockers early',
    desc: 'Managers work through a live approval queue, bulk-triage pending sheets, review projected risk, and generate cycle briefings.',
    points: [
      'One-click approve, return with notes, or bulk triage',
      'At-risk roster computed from elapsed cycle time',
      'Summary briefings covering on-track and blocked work',
      'Blocker resolution steps for stalled goals',
    ],
    sheetTitle: 'Approval queue · Engineering',
    sheetMeta: '3 items',
    rows: [
      { title: 'Database cluster region migration', progress: 0, status: 'Blocked', tone: 'danger', note: 'Waiting on IAM credentials' },
      { title: 'Mobile checkout accessibility audit', progress: 68, status: 'Approved', tone: 'success' },
      { title: 'SOC 2 access-review automation', progress: 34, status: 'Pending', tone: 'warning' },
    ],
  },
  admin: {
    label: 'Admin',
    title: 'Control cycle windows, org roles, and audits',
    desc: 'Administrators configure quarterly dates, manage reporting trees, push shared org goals, unlock closed sheets, and export CSV/Excel reports.',
    points: [
      'Selective Goal Unlocker for closed cycle windows',
      'Configurable goal-setting and Q1–Q4 dates',
      'Org management with multi-level reporting lines',
      'Queryable audit log across all sensitive actions',
    ],
    sheetTitle: 'Cycle configuration',
    sheetMeta: 'Active system',
    rows: [
      { title: 'Q2 2026 review window', progress: 100, status: 'Locked', tone: 'neutral' },
      { title: 'Q3 2026 check-in window', progress: 62, status: 'Open', tone: 'primary' },
      { title: 'Q4 2026 planning phase', progress: 0, status: 'Scheduled', tone: 'neutral' },
    ],
  },
};

const HEATMAP_CELLS = Array.from({ length: 91 }, (_, i) => {
  const wave = Math.sin(i / 5) + Math.sin(i / 13) + Math.cos(i / 7);
  return Math.max(0, Math.min(4, Math.round(wave + 2)));
});

const AT_RISK_SAMPLE = [
  { name: 'Priya Nair', projected: 42, risk: 'danger' },
  { name: 'Daniel Kim', projected: 58, risk: 'warning' },
  { name: 'Wei Lin', projected: 51, risk: 'danger' },
];

const CYCLE_HISTORY_SAMPLE = [
  { label: 'Q1', score: 58 },
  { label: 'Q2', score: 71 },
  { label: 'Q3', score: 84 },
  { label: 'Q4', score: 92 },
];

const PIPELINE = [
  { name: 'React', role: 'Interface', icon: Layers },
  { name: 'Express', role: 'REST API', icon: Server },
  { name: 'Socket.io', role: 'Live relay', icon: Zap },
  { name: 'MongoDB', role: 'Storage', icon: Database },
  { name: 'Groq', role: 'SMART scoring', icon: Lock },
];

const TECH_LIST = [
  'React 18', 'Vite', 'Tailwind CSS', 'Zustand', 'React Hook Form', 'Zod',
  'Recharts', 'Express', 'MongoDB', 'Mongoose', 'Socket.io', 'JWT + Refresh Cookies',
];

const FAQ_ITEMS = [
  {
    q: 'How does live sync work?',
    a: 'GoalFlow keeps a Socket.io connection open for authenticated sessions. When a goal is submitted, approved, returned, or updated during a check-in, connected workspaces receive the event right away.',
  },
  {
    q: 'Does the SMART scorer store goal text externally?',
    a: 'No. Draft evaluations run through stateless Groq Llama 3.1 calls. Goal content is scored in memory and returned directly to the client.',
  },
  {
    q: 'What does the Goal Unlocker do?',
    a: 'After a cycle window closes, employee sheets lock automatically. Admins can selectively unlock an individual sheet for approved edits without reopening the entire organization.',
  },
  {
    q: 'Can we define departments and reporting managers?',
    a: 'Yes. Org Management lets admins add users, assign departments, and configure reporting lines. Manager actions stay scoped to their reporting hierarchy.',
  },
  {
    q: 'How are sessions secured?',
    a: 'Passwords use bcrypt with 12 salt rounds. Authentication pairs a 15-minute JWT access token with an httpOnly, sameSite-strict refresh cookie, rate limiting, Helmet headers, and NoSQL input sanitization.',
  },
  {
    q: 'Can we self-host GoalFlow?',
    a: 'Yes. It runs on standard Node.js, Express, MongoDB, and React with no proprietary runtime requirements.',
  },
];

const EASE = [0.22, 1, 0.36, 1];

export default function ProductPage() {
  const navigate = useNavigate();
  const { darkMode, toggleDarkMode } = useUIStore();
  const { isAuthenticated, user } = useAuthStore();
  const prefersReducedMotion = useReducedMotion();

  const [activeWorkspace, setActiveWorkspace] = useState('employee');
  const [aiInput, setAiInput] = useState('Make the website faster.');
  const [aiScore, setAiScore] = useState(38);
  const [aiFeedback, setAiFeedback] = useState('Missing a target metric, baseline, and deadline.');
  const [aiScoring, setAiScoring] = useState(false);
  const [activeFaq, setActiveFaq] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [navScrolled, setNavScrolled] = useState(false);
  const [chartInView, setChartInView] = useState(false);

  const chartRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setNavScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const nodes = document.querySelectorAll('.gf-reveal');
    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      nodes.forEach((el) => el.setAttribute('data-visible', 'true'));
      setChartInView(true);
      return undefined;
    }

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-visible', 'true');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.05 }
    );
    nodes.forEach((el) => revealObserver.observe(el));

    let chartObserver;
    if (chartRef.current) {
      chartObserver = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setChartInView(true);
            chartObserver.disconnect();
          }
        },
        { rootMargin: '250px 0px' }
      );
      chartObserver.observe(chartRef.current);
    }

    return () => {
      revealObserver.disconnect();
      if (chartObserver) chartObserver.disconnect();
    };
  }, [prefersReducedMotion]);

  const handleLaunch = () => {
    if (isAuthenticated) {
      const role = user?.role;
      navigate(role === 'admin' ? '/admin/dashboard' : role === 'manager' ? '/manager/dashboard' : '/employee/dashboard');
    } else {
      navigate('/login');
    }
  };

  const handleAiOptimize = () => {
    if (aiScoring) return;
    setAiScoring(true);
    setTimeout(() => {
      setAiInput('Reduce checkout API p95 latency from 410 ms to 240 ms before the end of Q3 by shipping response caching and weekly query audits.');
      setAiScore(94);
      setAiFeedback('Clear objective with a measured baseline, target, owner action, and Q3 deadline.');
      setAiScoring(false);
    }, 650);
  };

  const resetAi = () => {
    setAiInput('Make the website faster.');
    setAiScore(38);
    setAiFeedback('Missing a target metric, baseline, and deadline.');
  };

  const statusTagStyle = (tone) => {
    if (tone === 'success') return { background: 'var(--color-success-light)', color: 'var(--color-success)' };
    if (tone === 'warning') return { background: 'var(--color-warning-light)', color: 'var(--color-warning)' };
    if (tone === 'danger') return { background: 'var(--color-danger-light)', color: 'var(--color-danger)' };
    if (tone === 'primary') return { background: 'var(--color-primary-light)', color: 'var(--color-primary)' };
    return { background: 'var(--color-surface-2)', color: 'var(--color-text-secondary)' };
  };

  const heatmapColor = (v) => {
    if (darkMode) {
      return ['#202226', '#1e3a5f', '#1d4ed8', '#3b82f6', '#60a5fa'][v];
    }
    return ['#ECECE8', '#DBEAFE', '#93C5FD', '#3B82F6', '#1D4ED8'][v];
  };

  const ws = WORKSPACES[activeWorkspace];

  return (
    <div
      id="top"
      className="min-h-screen font-sans antialiased transition-colors duration-200"
      style={{ background: 'var(--color-bg)', color: 'var(--color-text-primary)' }}
    >
      {/* ═══ NAVIGATION ═══ */}
      <header
        className="fixed top-0 left-0 right-0 z-50 transition-colors duration-200"
        style={{
          background: navScrolled
            ? (darkMode ? 'rgba(17,18,20,0.88)' : 'rgba(250,250,249,0.88)')
            : 'transparent',
          backdropFilter: navScrolled ? 'blur(12px)' : 'none',
          borderBottom: navScrolled ? '1px solid var(--color-border)' : '1px solid transparent',
        }}
      >
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <a
            href="#top"
            aria-label="GoalFlow home"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="shrink-0"
          >
            <Logo size={24} />
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:opacity-100 opacity-85 transition-opacity duration-150"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-9 h-9 rounded-lg flex items-center justify-center transition-colors duration-150"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              {darkMode ? <Sun size={16} strokeWidth={1.5} aria-hidden="true" /> : <Moon size={16} strokeWidth={1.5} aria-hidden="true" />}
            </button>

            <Link
              to="/login"
              className="hidden sm:inline-flex items-center h-9 px-3 text-sm font-medium rounded-lg transition-opacity duration-150 hover:opacity-80"
              style={{ color: 'var(--color-text-secondary)' }}
            >
              {isAuthenticated ? 'Dashboard' : 'Log in'}
            </Link>

            <button
              type="button"
              onClick={handleLaunch}
              className="hidden sm:inline-flex items-center gap-1.5 h-9 px-4 rounded-lg text-sm font-medium transition-opacity duration-150 hover:opacity-90"
              style={{
                background: 'var(--color-text-primary)',
                color: 'var(--color-bg)',
              }}
            >
              {isAuthenticated ? 'Open app' : 'Open demo'}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden w-9 h-9 rounded-lg flex items-center justify-center"
              style={{ color: 'var(--color-text-primary)' }}
            >
              {mobileMenuOpen ? <X size={18} strokeWidth={1.5} /> : <Menu size={18} strokeWidth={1.5} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div
            className="md:hidden px-6 py-4 space-y-1"
            style={{
              background: 'var(--color-surface)',
              borderBottom: '1px solid var(--color-border)',
            }}
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-sm"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                {link.label}
              </a>
            ))}
            <div className="pt-3 flex items-center gap-3" style={{ borderTop: '1px solid var(--color-border)' }}>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLaunch();
                }}
                className="w-full h-11 rounded-lg text-sm font-medium"
                style={{ background: 'var(--color-text-primary)', color: 'var(--color-bg)' }}
              >
                {isAuthenticated ? 'Open app' : 'Open demo'}
              </button>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* ═══ HERO (immediately visible for fast LCP; rounded reel card below) ═══ */}
        <section className="pt-28 sm:pt-32 pb-16 sm:pb-24 px-6">
          <div className="max-w-6xl mx-auto">
            <div className="max-w-2xl mx-auto text-center space-y-6">
              <h1
                className="text-4xl sm:text-5xl lg:text-[60px] font-medium leading-[1.06] tracking-[-0.03em]"
                style={{ color: 'var(--color-text-primary)' }}
              >
                Quarterly goals, tracked where work happens
              </h1>

              <p
                className="text-base sm:text-lg leading-relaxed max-w-xl mx-auto"
                style={{ color: 'var(--color-text-secondary)' }}
              >
                GoalFlow connects employee goal sheets, manager approvals, quarterly check-ins, and org reporting in one workspace with live updates and SMART scoring.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleLaunch}
                  className="inline-flex items-center gap-2 h-11 px-5 rounded-lg text-sm font-medium transition-opacity duration-150 hover:opacity-90"
                  style={{
                    background: 'var(--color-text-primary)',
                    color: 'var(--color-bg)',
                  }}
                >
                  {isAuthenticated ? 'Open dashboard' : 'Open live demo'}
                  <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
                </button>
                <a
                  href="#workspaces"
                  className="inline-flex items-center h-11 px-5 rounded-lg text-sm font-medium transition-colors duration-150"
                  style={{
                    background: 'var(--color-surface)',
                    color: 'var(--color-text-primary)',
                    border: '1px solid var(--color-border-strong)',
                  }}
                >
                  Explore workspaces
                </a>
              </div>
            </div>

            {/* Wide rounded product reel card */}
            <div className="mt-12 sm:mt-16 max-w-5xl mx-auto">
              <Suspense
                fallback={
                  <div
                    className="rounded-[28px] p-3"
                    style={{
                      background: 'var(--color-surface-2)',
                      border: '1px solid var(--color-border)',
                    }}
                  >
                    <div className="h-[440px] rounded-[20px] skeleton" />
                  </div>
                }
              >
                <HeroDemo />
              </Suspense>
            </div>
          </div>
        </section>

        {/* ═══ PLATFORM SPECS (verified facts from the codebase) ═══ */}
        <section className="px-6 gf-reveal">
          <div
            className="max-w-6xl mx-auto py-12 grid grid-cols-2 md:grid-cols-4 gap-8"
            style={{
              borderTop: '1px solid var(--color-border)',
              borderBottom: '1px solid var(--color-border)',
            }}
          >
            {PLATFORM_SPECS.map((spec) => (
              <div key={spec.label} className="space-y-1">
                <p
                  className="text-3xl font-medium tracking-tight"
                  style={{ color: 'var(--color-text-primary)', fontVariantNumeric: 'tabular-nums' }}
                >
                  {spec.value}
                </p>
                <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
                  {spec.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ═══ OVERVIEW / PROBLEMS ═══ */}
        <section id="overview" className="py-24 sm:py-32 px-6">
          <div className="max-w-6xl mx-auto">
            <div className="max-w-xl mb-14 gf-reveal">
              <h2 className="text-3xl sm:text-4xl font-medium leading-[1.15] tracking-[-0.02em]">
                Why quarterly OKRs stall in static docs
              </h2>
              <p className="text-[15px] mt-3 leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                Most goal cycles break down between kickoff and review week.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-10 gf-reveal">
              {PROBLEMS.map((p) => (
                <div
                  key={p.index}
                  className="pt-6 space-y-3"
                  style={{ borderTop: '1px solid var(--color-border-strong)' }}
                >
                  <span
                    className="text-xs font-mono"
                    style={{ color: 'var(--color-text-muted)', fontVariantNumeric: 'tabular-nums' }}
                  >
                    {p.index}
                  </span>
                  <h3 className="text-lg font-medium" style={{ color: 'var(--color-text-primary)' }}>
                    {p.title}
                  </h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                    {p.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══ FRAMEWORK PILLARS ═══ */}
        <section className="pb-24 sm:pb-32 px-6">
          <div className="max-w-6xl mx-auto">
            <div className="max-w-xl mb-14 gf-reveal">
              <h2 className="text-3xl sm:text-4xl font-medium leading-[1.15] tracking-[-0.02em]">
                Built around live state, not periodic exports
              </h2>
            </div>

            <div className="grid md:grid-cols-3 gap-5 gf-reveal">
              {PILLARS.map((pillar) => (
                <div
                  key={pillar.title}
                  className="rounded-2xl p-6 flex flex-col justify-between gap-6"
                  style={{
                    background: 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  <div className="space-y-3">
                    <h3 className="text-lg font-medium" style={{ color: 'var(--color-text-primary)' }}>
                      {pillar.title}
                    </h3>
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                      {pillar.desc}
                    </p>
                  </div>
                  <p
                    className="text-xs font-mono pt-4"
                    style={{ borderTop: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}
                  >
                    {pillar.meta}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══ ROLE WORKSPACES ═══ */}
        <section
          id="workspaces"
          className="py-24 sm:py-32 px-6"
          style={{
            background: 'var(--color-sidebar-bg)',
            borderTop: '1px solid var(--color-border)',
            borderBottom: '1px solid var(--color-border)',
          }}
        >
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 gf-reveal">
              <div className="max-w-lg">
                <h2 className="text-3xl sm:text-4xl font-medium leading-[1.15] tracking-[-0.02em]">
                  One platform, three role workspaces
                </h2>
                <p className="text-[15px] mt-3" style={{ color: 'var(--color-text-secondary)' }}>
                  Each role sees only the workflows and hierarchy scoped to them.
                </p>
              </div>

              <div
                role="tablist"
                aria-label="Role workspaces"
                className="inline-flex rounded-lg p-1 self-start md:self-auto"
                style={{
                  background: 'var(--color-surface-2)',
                  border: '1px solid var(--color-border)',
                }}
              >
                {Object.entries(WORKSPACES).map(([key, item]) => {
                  const isActive = activeWorkspace === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      id={`ws-tab-${key}`}
                      aria-selected={isActive}
                      aria-controls={`ws-panel-${key}`}
                      onClick={() => setActiveWorkspace(key)}
                      className="px-4 py-2 rounded-md text-sm font-medium transition-colors duration-150"
                      style={{
                        background: isActive ? 'var(--color-surface)' : 'transparent',
                        color: isActive ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                        boxShadow: isActive ? 'var(--shadow-sm)' : 'none',
                      }}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeWorkspace}
                role="tabpanel"
                id={`ws-panel-${activeWorkspace}`}
                aria-labelledby={`ws-tab-${activeWorkspace}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: prefersReducedMotion ? 0 : 0.25, ease: EASE }}
                className="grid lg:grid-cols-[1fr_1.15fr] gap-10 lg:gap-14 items-start"
              >
                <div className="space-y-5">
                  <h3 className="text-2xl font-medium leading-snug tracking-[-0.015em]">
                    {ws.title}
                  </h3>
                  <p className="text-[15px] leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                    {ws.desc}
                  </p>
                  <ul className="space-y-3 pt-2">
                    {ws.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5 text-sm" style={{ color: 'var(--color-text-secondary)' }}>
                        <Check size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div
                  className="rounded-2xl p-6"
                  style={{
                    background: 'var(--color-surface)',
                    border: '1px solid var(--color-border-strong)',
                    boxShadow: 'var(--shadow-md)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2 pb-4 mb-2" style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <p className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>
                      {ws.sheetTitle}
                    </p>
                    <span className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>
                      {ws.sheetMeta}
                    </span>
                  </div>

                  <div>
                    {ws.rows.map((row, idx) => (
                      <div
                        key={row.title}
                        className="py-4 space-y-2.5"
                        style={idx > 0 ? { borderTop: '1px solid var(--color-border)' } : undefined}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <p className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>
                            {row.title}
                          </p>
                          <span
                            className="text-xs font-medium px-2 py-0.5 rounded-md shrink-0"
                            style={statusTagStyle(row.tone)}
                          >
                            {row.status}
                          </span>
                        </div>
                        {row.note ? (
                          <p className="text-xs" style={{ color: 'var(--color-danger)' }}>
                            {row.note}
                          </p>
                        ) : (
                          <div className="flex items-center gap-3">
                            <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--color-surface-2)' }}>
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${row.progress}%`,
                                  background: row.tone === 'primary' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                                  opacity: row.progress === 0 ? 0 : 1,
                                }}
                              />
                            </div>
                            <span
                              className="text-xs font-mono w-9 text-right"
                              style={{ color: 'var(--color-text-muted)', fontVariantNumeric: 'tabular-nums' }}
                            >
                              {row.progress}%
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* ═══ INTERACTIVE SMART SCORER ═══ */}
        <section id="smart-scorer" className="py-24 sm:py-32 px-6">
          <div className="max-w-4xl mx-auto">
            <div className="max-w-xl mb-12 gf-reveal">
              <h2 className="text-3xl sm:text-4xl font-medium leading-[1.15] tracking-[-0.02em]">
                Tighten vague goals before submission
              </h2>
              <p className="text-[15px] mt-3 leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                The draft scorer checks specificity, metrics, and deadlines via stateless Groq Llama 3.1 calls. Try the sample rewrite below.
              </p>
            </div>

            <div
              className="gf-reveal rounded-2xl p-6 sm:p-8 grid md:grid-cols-2 gap-8"
              style={{
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border-strong)',
              }}
            >
              <div className="space-y-4">
                <div className="space-y-2">
                  <label
                    htmlFor="ai-goal-input"
                    className="block text-xs font-medium"
                    style={{ color: 'var(--color-text-secondary)' }}
                  >
                    Draft objective
                  </label>
                  <textarea
                    id="ai-goal-input"
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    rows={4}
                    className="input-field resize-none text-base sm:text-sm"
                  />
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleAiOptimize}
                    disabled={aiScoring}
                    className="h-10 px-4 rounded-lg text-sm font-medium transition-opacity duration-150 hover:opacity-90 disabled:opacity-50"
                    style={{ background: 'var(--color-text-primary)', color: 'var(--color-bg)' }}
                  >
                    {aiScoring ? 'Scoring...' : 'Run sample rewrite'}
                  </button>
                  <button
                    type="button"
                    onClick={resetAi}
                    className="h-10 px-4 rounded-lg text-sm font-medium transition-colors duration-150"
                    style={{
                      background: 'transparent',
                      color: 'var(--color-text-secondary)',
                      border: '1px solid var(--color-border-strong)',
                    }}
                  >
                    Reset
                  </button>
                </div>
              </div>

              <div
                className="flex flex-col justify-between md:pl-8 md:border-l"
                style={{ borderColor: 'var(--color-border)' }}
              >
                <div className="space-y-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
                      SMART score
                    </span>
                    <span
                      className="text-3xl font-medium"
                      style={{
                        color: aiScore >= 80 ? 'var(--color-success)' : 'var(--color-warning)',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {aiScore}
                      <span className="text-sm font-normal" style={{ color: 'var(--color-text-muted)' }}>/100</span>
                    </span>
                  </div>

                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--color-surface-2)' }}>
                    <div
                      className="h-full rounded-full transition-[width,background-color] duration-300"
                      style={{
                        width: `${aiScore}%`,
                        background: aiScore >= 80 ? 'var(--color-success)' : 'var(--color-warning)',
                      }}
                    />
                  </div>

                  <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                    {aiFeedback}
                  </p>
                </div>

                <p className="text-xs pt-4 mt-6" style={{ borderTop: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}>
                  Demo preview · Live app uses Groq Llama-3.1-8b-instant
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ═══ ANALYTICS ═══ */}
        <section
          id="analytics"
          className="py-24 sm:py-32 px-6"
          style={{
            background: 'var(--color-sidebar-bg)',
            borderTop: '1px solid var(--color-border)',
            borderBottom: '1px solid var(--color-border)',
          }}
        >
          <div className="max-w-6xl mx-auto">
            <div className="max-w-xl mb-12 gf-reveal">
              <h2 className="text-3xl sm:text-4xl font-medium leading-[1.15] tracking-[-0.02em]">
                Progress against pace, not guesswork
              </h2>
              <p className="text-[15px] mt-3 leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                Charts compare actual goal progress against elapsed cycle time. Figures below show sample data from a demo quarter.
              </p>
            </div>

            <div className="grid lg:grid-cols-[2fr_1fr] gap-5">
              {/* Main wide chart */}
              <div
                ref={chartRef}
                className="gf-reveal rounded-2xl p-6"
                style={{
                  background: 'var(--color-surface)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
                  <div>
                    <h3 className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>
                      Cycle progress vs. pace
                    </h3>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
                      Weeks 1–9 · sample data
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-0.5 rounded" style={{ background: 'var(--color-primary)' }} aria-hidden="true" />
                      Actual
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-3 h-0 border-t border-dashed" style={{ borderColor: 'var(--color-text-muted)' }} aria-hidden="true" />
                      Pace
                    </span>
                  </div>
                </div>
                <div className="h-[296px]">
                  {chartInView ? (
                    <Suspense fallback={<div className="h-[296px] rounded-xl skeleton" />}>
                      <VelocityChart darkMode={darkMode} animate={!prefersReducedMotion} />
                    </Suspense>
                  ) : (
                    <div className="h-[296px] rounded-xl skeleton" />
                  )}
                </div>
              </div>

              {/* Compact stat stack — plain numbers, no decorative mini-charts */}
              <div className="flex flex-col gap-5 gf-reveal">
                {[
                  { label: 'Alignment score', value: '92.4%', note: '+2.5 pts vs last quarter' },
                  { label: 'Goals completed', value: '48', note: 'Across 4 teams in demo' },
                  { label: 'At-risk alerts', value: '3', note: 'Trailing cycle pace' },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="flex-1 rounded-2xl p-6 flex flex-col justify-center"
                    style={{
                      background: 'var(--color-surface)',
                      border: '1px solid var(--color-border)',
                    }}
                  >
                    <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{stat.label}</p>
                    <p
                      className="text-3xl font-medium mt-1.5 tracking-tight"
                      style={{ color: 'var(--color-text-primary)', fontVariantNumeric: 'tabular-nums' }}
                    >
                      {stat.value}
                    </p>
                    <p className="text-xs mt-1.5" style={{ color: 'var(--color-text-secondary)' }}>{stat.note}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Secondary analytics views */}
            <div className="grid md:grid-cols-3 gap-5 mt-5 gf-reveal">
              <div
                className="rounded-2xl p-6"
                style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
              >
                <p className="text-sm font-medium mb-4" style={{ color: 'var(--color-text-primary)' }}>
                  Check-in heatmap
                </p>
                <div className="grid grid-cols-[repeat(13,minmax(0,1fr))] gap-1" aria-hidden="true">
                  {HEATMAP_CELLS.map((v, i) => (
                    <div
                      key={i}
                      className="aspect-square rounded-[3px]"
                      style={{ background: heatmapColor(v) }}
                    />
                  ))}
                </div>
                <p className="text-xs mt-4" style={{ color: 'var(--color-text-muted)' }}>
                  90-day check-in density
                </p>
              </div>

              <div
                className="rounded-2xl p-6 flex flex-col justify-between"
                style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
              >
                <div>
                  <p className="text-sm font-medium mb-4" style={{ color: 'var(--color-text-primary)' }}>
                    At-risk radar
                  </p>
                  <div>
                    {AT_RISK_SAMPLE.map((emp, idx) => (
                      <div
                        key={emp.name}
                        className="py-2.5 flex items-center justify-between text-sm"
                        style={idx > 0 ? { borderTop: '1px solid var(--color-border)' } : undefined}
                      >
                        <span style={{ color: 'var(--color-text-primary)' }}>{emp.name}</span>
                        <span
                          className="text-xs font-medium px-2 py-0.5 rounded-md"
                          style={{ ...statusTagStyle(emp.risk), fontVariantNumeric: 'tabular-nums' }}
                        >
                          {emp.projected}% proj.
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                <p className="text-xs mt-4" style={{ color: 'var(--color-text-muted)' }}>
                  Sample projection vs. elapsed time
                </p>
              </div>

              <div
                className="rounded-2xl p-6 flex flex-col justify-between"
                style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
              >
                <p className="text-sm font-medium mb-4" style={{ color: 'var(--color-text-primary)' }}>
                  Quarter-over-quarter
                </p>
                <div className="flex items-end gap-3 h-28">
                  {CYCLE_HISTORY_SAMPLE.map((c, idx) => (
                    <div key={c.label} className="flex-1 h-full flex flex-col items-center gap-2">
                      <div className="w-full flex-1 flex items-end">
                        <div
                          className="w-full rounded-t-md"
                          style={{
                            height: `${c.score}%`,
                            background: idx === CYCLE_HISTORY_SAMPLE.length - 1
                              ? 'var(--color-primary)'
                              : 'var(--color-surface-2)',
                            border: idx === CYCLE_HISTORY_SAMPLE.length - 1
                              ? 'none'
                              : '1px solid var(--color-border-strong)',
                          }}
                        />
                      </div>
                      <span className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>{c.label}</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs mt-4" style={{ color: 'var(--color-text-muted)' }}>
                  Single contributor score trend
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ═══ ARCHITECTURE ═══ */}
        <section id="architecture" className="py-24 sm:py-32 px-6">
          <div className="max-w-5xl mx-auto">
            <div className="max-w-xl mb-12 gf-reveal">
              <h2 className="text-3xl sm:text-4xl font-medium leading-[1.15] tracking-[-0.02em]">
                A straightforward stack you can self-host
              </h2>
              <p className="text-[15px] mt-3 leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
                Standard Node.js, Express, MongoDB, and React — with WebSockets for updates and Groq for SMART scoring.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 gf-reveal">
              {PIPELINE.map((node, i) => (
                <div
                  key={node.name}
                  className="rounded-xl p-5 space-y-3"
                  style={{
                    background: 'var(--color-surface)',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  <div className="flex items-center justify-between">
                    <node.icon size={16} strokeWidth={1.5} style={{ color: 'var(--color-text-secondary)' }} aria-hidden="true" />
                    <span className="text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>
                      0{i + 1}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>{node.name}</p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>{node.role}</p>
                  </div>
                </div>
              ))}
            </div>

            <p className="text-xs mt-8 leading-relaxed gf-reveal" style={{ color: 'var(--color-text-muted)' }}>
              {TECH_LIST.join(' · ')}
            </p>
          </div>
        </section>

        {/* ═══ FAQ ═══ */}
        <section
          id="faq"
          className="py-24 sm:py-32 px-6"
          style={{ borderTop: '1px solid var(--color-border)' }}
        >
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.02em] mb-12 gf-reveal">
              Frequently asked questions
            </h2>

            <div className="gf-reveal" style={{ borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)' }}>
              {FAQ_ITEMS.map((faq, idx) => {
                const open = activeFaq === idx;
                return (
                  <div
                    key={faq.q}
                    style={idx > 0 ? { borderTop: '1px solid var(--color-border)' } : undefined}
                  >
                    <button
                      type="button"
                      id={`faq-btn-${idx}`}
                      aria-expanded={open}
                      aria-controls={`faq-panel-${idx}`}
                      onClick={() => setActiveFaq(open ? null : idx)}
                      className="w-full py-5 flex items-center justify-between gap-4 text-left"
                    >
                      <span className="text-[15px] font-medium" style={{ color: 'var(--color-text-primary)' }}>
                        {faq.q}
                      </span>
                      <ChevronDown
                        size={16}
                        strokeWidth={1.5}
                        aria-hidden="true"
                        className="shrink-0 transition-transform duration-200"
                        style={{
                          color: 'var(--color-text-muted)',
                          transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
                        }}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div
                          id={`faq-panel-${idx}`}
                          role="region"
                          aria-labelledby={`faq-btn-${idx}`}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: prefersReducedMotion ? 0 : 0.22, ease: EASE }}
                          className="overflow-hidden"
                        >
                          <p className="pb-5 text-sm leading-relaxed max-w-2xl" style={{ color: 'var(--color-text-secondary)' }}>
                            {faq.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ═══ FINAL CTA ═══ */}
        <section className="py-24 sm:py-28 px-6">
          <div className="max-w-3xl mx-auto text-center space-y-6 gf-reveal">
            <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.02em]">
              Try all three workspaces in the demo
            </h2>
            <p className="text-[15px] max-w-lg mx-auto leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
              Sign in with the seeded Employee, Manager, or Admin account to walk through a full goal cycle.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={handleLaunch}
                className="inline-flex items-center gap-2 h-11 px-6 rounded-lg text-sm font-medium transition-opacity duration-150 hover:opacity-90"
                style={{ background: 'var(--color-text-primary)', color: 'var(--color-bg)' }}
              >
                {isAuthenticated ? 'Open dashboard' : 'Launch demo'}
                <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* ═══ FOOTER ═══ */}
      <footer
        className="py-16 px-6"
        style={{ borderTop: '1px solid var(--color-border)' }}
      >
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-10">
          <div className="col-span-2 md:col-span-1 space-y-3">
            <Logo size={22} />
            <p className="text-xs leading-relaxed max-w-xs" style={{ color: 'var(--color-text-muted)' }}>
              Role-based quarterly OKR planning, approvals, check-ins, and reporting.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-medium" style={{ color: 'var(--color-text-primary)' }}>Product</h3>
            <ul className="space-y-2 text-xs" style={{ color: 'var(--color-text-muted)' }}>
              <li><a href="#workspaces" className="hover:underline">Workspaces</a></li>
              <li><a href="#smart-scorer" className="hover:underline">SMART scorer</a></li>
              <li><a href="#analytics" className="hover:underline">Analytics</a></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-medium" style={{ color: 'var(--color-text-primary)' }}>Platform</h3>
            <ul className="space-y-2 text-xs" style={{ color: 'var(--color-text-muted)' }}>
              <li><a href="#architecture" className="hover:underline">Architecture</a></li>
              <li><a href="#faq" className="hover:underline">FAQ</a></li>
              <li>Express &amp; MongoDB</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-medium" style={{ color: 'var(--color-text-primary)' }}>Access</h3>
            <ul className="space-y-2 text-xs" style={{ color: 'var(--color-text-muted)' }}>
              <li><Link to="/login" className="hover:underline">Sign in</Link></li>
            </ul>
          </div>
        </div>

        <div
          className="max-w-6xl mx-auto mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs"
          style={{ borderTop: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}
        >
          <span>&copy; {new Date().getFullYear()} GoalFlow</span>
          <span>Built by Vinayak Patel</span>
        </div>
      </footer>
    </div>
  );
}
