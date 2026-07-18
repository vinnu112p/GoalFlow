import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion, useInView } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  ArrowRight, Sparkles, Layers, Users, Lock, CheckCircle2,
  ChevronDown, Check, Activity, Database, Server, Zap, Cpu,
  Sun, Moon, Github, Play, Shield, Clock, BarChart3,
  Target, MessageSquare, Bell, Settings, Eye, RefreshCw,
  ChevronRight, AlertTriangle, TrendingUp, Workflow, Flame, Radar,
  Atom, Palette, Leaf, Plug, Brain, Box, Mail
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer
} from 'recharts';
import useUIStore from '../../store/uiStore';
import useAuthStore from '../../store/authStore';
import useMouseTilt from '../../hooks/useMouseTilt';
import MagneticButton from '../../components/product/MagneticButton';
import HeroDemo from '../../components/product/HeroDemo';
import CountUp from '../../components/product/CountUp';
import { LogoMark } from '../../components/ui/Logo';
import { WireCube, OrbitRings } from '../../components/product/FloatingShapes';

gsap.registerPlugin(ScrollTrigger);

/* ─── MOCK DATA ─────────────────────────────────────────── */
const ANALYTICS_DATA = [
  { name: 'W1', score: 32, completed: 2 },
  { name: 'W2', score: 40, completed: 4 },
  { name: 'W3', score: 38, completed: 5 },
  { name: 'W4', score: 55, completed: 8 },
  { name: 'W5', score: 62, completed: 11 },
  { name: 'W6', score: 58, completed: 10 },
  { name: 'W7', score: 74, completed: 15 },
  { name: 'W8', score: 85, completed: 19 },
  { name: 'W9', score: 92, completed: 24 }
];

// Deterministic wave pattern (0-4 intensity) — mirrors HeatmapCalendar.jsx's check-in density scale
const HEATMAP_CELLS = Array.from({ length: 91 }, (_, i) => {
  const wave = Math.sin(i / 5) + Math.sin(i / 13) + Math.cos(i / 7);
  return Math.max(0, Math.min(4, Math.round(wave + 2)));
});

const heatmapColorClass = (value, darkMode) => {
  const darkScale = ['bg-zinc-800/60', 'bg-emerald-900/60', 'bg-emerald-700/70', 'bg-emerald-500/80', 'bg-emerald-400'];
  const lightScale = ['bg-zinc-100', 'bg-emerald-100', 'bg-emerald-300', 'bg-emerald-500', 'bg-emerald-600'];
  return darkMode ? darkScale[value] : lightScale[value];
};

// Mirrors AtRiskView.jsx: employees whose projected completion trails cycle-time-elapsed
const AT_RISK_MOCK = [
  { name: 'Priya N.', projected: 42, risk: 'high' },
  { name: 'Daniel K.', projected: 58, risk: 'medium' },
  { name: 'Wei L.', projected: 51, risk: 'high' },
];

// Mirrors CycleHistoryChart.jsx: one employee's score trend across cycles
const CYCLE_HISTORY_MOCK = [
  { label: 'Q1', score: 58 },
  { label: 'Q2', score: 71 },
  { label: 'Q3', score: 84 },
  { label: 'Q4', score: 92 },
];

const STATS = [
  { end: 4200, suffix: '+', label: 'Goals Tracked' },
  { end: 98.4, decimals: 1, suffix: '%', label: 'Alignment Rate' },
  { end: 100, prefix: '<', suffix: 'ms', label: 'Real-Time Sync' },
  { end: 3, label: 'Role Workspaces' }
];

const PROBLEMS = [
  {
    icon: AlertTriangle,
    title: 'The Set-and-Forget Loop',
    desc: 'OKRs are written during week 1 and never opened again until week 12. Teams lose track of what drives actual business value.'
  },
  {
    icon: Clock,
    title: 'The Silent Blocker',
    desc: 'When employees get stuck, they flag it in a weekly status report that managers read three days later. Projects stall.'
  },
  {
    icon: RefreshCw,
    title: 'Refresh and Wait Latency',
    desc: 'Static enterprise tools require constant refreshes, email approval chains, and complex multi-step forms that kill adoption.'
  }
];

const PILLARS = [
  {
    icon: Zap,
    accent: 'emerald',
    title: 'Zero-Latency WebSocket Engine',
    subtitle: 'Socket.io + React',
    desc: 'Persistent event-driven connections propagate changes in under 100ms. When an employee updates a goal, the manager sees it instantly — no refresh required.',
    metric: { end: 100, prefix: '<', suffix: 'ms' },
    metricLabel: 'propagation'
  },
  {
    icon: Sparkles,
    accent: 'violet',
    title: 'AI-Powered OKR Coaching',
    subtitle: 'Groq + Llama 3.1',
    desc: 'Stateless Llama 3.1 models evaluate drafted OKRs in real-time. Get SMART scores and instant suggestions before manager submission.',
    metric: { end: 94, suffix: '%' },
    metricLabel: 'score accuracy'
  },
  {
    icon: BarChart3,
    accent: 'cyan',
    title: 'High-Fidelity 3D Analytics',
    subtitle: 'Recharts + SVG Filters',
    desc: 'Custom feDropShadow SVG filters and vertical linear gradients project soft 3D shadows, turning raw data into an illuminated visual story.',
    metric: { end: 12, suffix: '+' },
    metricLabel: 'chart types'
  }
];

const WORKSPACES = {
  employee: {
    badge: 'Role Workspace 01',
    title: 'The Employee Flow State',
    desc: 'Design your quarterly focus with confidence. GoalFlow gives contributors a frictionless workspace to log check-ins, request approvals, and use the SMART Template Library.',
    accent: 'violet',
    points: [
      'Instant setup with curated role-specific templates',
      'Goal dependency graph with automatic cycle detection',
      'Threaded goal check-in chat bubbles',
      'Live SMART score as you type, before you submit'
    ],
    mockup: {
      header: 'My Goal Sheet',
      status: 'In Progress',
      items: [
        { name: 'Optimize API response times by 40%', progress: 72, color: 'emerald' },
        { name: 'Implement caching layer for dashboards', progress: 45, color: 'violet' },
        { name: 'Write documentation for v2.0 endpoints', progress: 91, color: 'cyan' }
      ]
    }
  },
  manager: {
    badge: 'Role Workspace 02',
    title: 'The Manager Enablement Hub',
    desc: 'Protect your team\'s velocity by removing blockers instantly. Monitor completion projections, triage flagged items, and read AI Team Summary briefings.',
    accent: 'cyan',
    points: [
      'One-click approval queue with live WebSocket sync',
      'AI-generated Team Summary Briefing digests',
      'At-risk employee prediction from projected completion',
      'Blocker triage with AI-suggested resolutions'
    ],
    mockup: {
      header: 'Approval Queue',
      status: 'Active Triage',
      items: [
        { name: 'Database Cluster Migration', progress: 0, color: 'rose', blocked: true, blocker: 'AWS credential delays' },
        { name: 'Frontend Performance Audit', progress: 68, color: 'emerald' },
        { name: 'Security Compliance Review', progress: 34, color: 'amber' }
      ]
    }
  },
  admin: {
    badge: 'Role Workspace 03',
    title: 'The Admin Governance Panel',
    desc: 'Complete organization control without administrative overhead. Define quarter windows, unlock specific sheets, and review immutable audit logs.',
    accent: 'emerald',
    points: [
      'Goal Unlocker overrides for closed cycle windows',
      'Dynamic timeline cycle settings',
      'Immutable Mongoose schema audit records',
      'Organization-wide user management'
    ],
    mockup: {
      header: 'Cycle Configuration',
      status: 'Active System',
      items: [
        { name: 'Q3 2024 Goal Setting Window', progress: 100, color: 'emerald', locked: true },
        { name: 'Q4 2024 Planning Phase', progress: 15, color: 'violet' },
        { name: 'Annual Review Cycle', progress: 0, color: 'cyan' }
      ]
    }
  }
};

const TECH_STACK = [
  { name: 'React', icon: Atom },
  { name: 'Vite', icon: Zap },
  { name: 'Tailwind CSS', icon: Palette },
  { name: 'MongoDB', icon: Leaf },
  { name: 'Express.js', icon: Server },
  { name: 'Socket.io', icon: Plug },
  { name: 'Groq AI', icon: Brain },
  { name: 'Zustand', icon: Box },
  { name: 'Recharts', icon: BarChart3 },
  { name: 'JWT Auth', icon: Lock },
  { name: 'Nodemailer', icon: Mail },
  { name: 'Mongoose', icon: Database }
];

const FAQ_ITEMS = [
  { q: 'How does the live WebSocket sync work?', a: 'GoalFlow establishes a zero-latency bidirectional connection between the client and server using Socket.io. When any objective updates, progress slides, or blocker logs are committed, all relevant dashboards receive the event instantly without requiring page refreshes.' },
  { q: 'Does the AI scoring engine store our confidential goals?', a: 'No. The Groq Llama 3.1 AI pipeline processes goal evaluations statelessly. Your team objectives are analyzed in memory and immediately discarded. No goal details are ever used to train public language models.' },
  { q: 'What is the Goal Unlocker override?', a: 'Once a quarter/cycle closes, goal setting windows lock down for employees. The Admin Workspace features a Goal Unlocker override panel that allows administrators to selectively open specific employee sheets for late modifications without unlocking the entire organization.' },
  { q: 'Can we configure custom departments and roles?', a: 'Yes. The Org Management system allows administrators to dynamically add users, customize departments, and assign multi-level reporting managers to reflect your exact corporate structure.' },
  { q: 'How secure is our goal data?', a: 'Passwords are hashed with bcrypt (12 salt rounds) — never stored in plain text. Sessions use short-lived 15-minute JWT access tokens paired with an httpOnly, sameSite-strict refresh cookie, so a stolen access token expires fast. Every approval, edit, and unlock is written to an immutable audit log. Our Groq AI calls are stateless — goal text is evaluated in memory and never used to train third-party models.' },
  { q: 'Can we run GoalFlow on our own infrastructure?', a: 'Yes. The stack is standard Node.js, Express, MongoDB, and React — no proprietary runtime. It runs anywhere you can host a Node server and a MongoDB instance, self-managed or on MongoDB Atlas.' }
];

/* ─── ACCENT COLOR MAP ──────────────────────────────────── */
const accentMap = {
  emerald: {
    text: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20',
    ring: 'ring-emerald-500/20',
    dot: 'bg-emerald-400',
    gradient: 'from-emerald-500 to-emerald-600'
  },
  violet: {
    text: 'text-violet-400',
    bg: 'bg-violet-500/10',
    border: 'border-violet-500/20',
    ring: 'ring-violet-500/20',
    dot: 'bg-violet-400',
    gradient: 'from-violet-500 to-violet-600'
  },
  cyan: {
    text: 'text-cyan-400',
    bg: 'bg-cyan-500/10',
    border: 'border-cyan-500/20',
    ring: 'ring-cyan-500/20',
    dot: 'bg-cyan-400',
    gradient: 'from-cyan-500 to-cyan-600'
  },
  indigo: {
    text: 'text-indigo-400',
    bg: 'bg-indigo-500/10',
    border: 'border-indigo-500/20',
    ring: 'ring-indigo-500/20',
    dot: 'bg-indigo-400',
    gradient: 'from-indigo-500 to-indigo-600'
  },
  rose: {
    text: 'text-rose-400',
    bg: 'bg-rose-500/10',
    border: 'border-rose-500/20',
    ring: 'ring-rose-500/20',
    dot: 'bg-rose-400',
    gradient: 'from-rose-500 to-rose-600'
  },
  amber: {
    text: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/20',
    ring: 'ring-amber-500/20',
    dot: 'bg-amber-400',
    gradient: 'from-amber-500 to-amber-600'
  }
};

/* ─── WORKSPACE AMBIENT GLOW (per-accent, theme-aware) ──── */
const workspaceGlow = {
  violet: { dark: 'bg-violet-600/25', light: 'bg-violet-300/40' },
  cyan: { dark: 'bg-cyan-600/20', light: 'bg-cyan-300/35' },
  emerald: { dark: 'bg-emerald-600/20', light: 'bg-emerald-300/35' },
};

/* ─── MAIN COMPONENT ────────────────────────────────────── */
export default function ProductPage() {
  const navigate = useNavigate();
  const { darkMode, toggleDarkMode } = useUIStore();
  const { isAuthenticated, user } = useAuthStore();

  const [activeWorkspace, setActiveWorkspace] = useState('employee');
  const [aiInput, setAiInput] = useState('I want to make the website faster.');
  const [aiScore, setAiScore] = useState(38);
  const [aiFeedback, setAiFeedback] = useState('Goal is too vague. Missing measurable metrics and specific timeframes.');
  const [aiScoring, setAiScoring] = useState(false);
  const [activeFaq, setActiveFaq] = useState(null);
  const [navScrolled, setNavScrolled] = useState(false);

  const heroRef = useRef(null);
  const chartRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const chartInView = useInView(chartRef, { once: true, amount: 0.35 });

  const panelTilt = useMouseTilt({ max: 5, disabled: prefersReducedMotion });

  /* ── Lenis Smooth Scroll ──
     Driven by a single clock (gsap.ticker) so it never fights a parallel
     requestAnimationFrame loop — running both double-drives the same
     instance and causes scroll jitter. */
  useEffect(() => {
    if (prefersReducedMotion) return undefined;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 2,
    });

    const onTick = (time) => lenis.raf(time * 1000);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, [prefersReducedMotion]);

  /* ── Scroll listener for navbar ── */
  useEffect(() => {
    const handleScroll = () => {
      setNavScrolled(window.scrollY > 60);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  /* ── GSAP Animations ── */
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        // Skip scroll-driven motion entirely — reveal everything in its final state.
        gsap.set(
          ['.gsap-hero-badge', '.gsap-hero-heading', '.gsap-hero-body', '.gsap-hero-ctas', '.gsap-reveal'],
          { opacity: 1, y: 0 }
        );
        gsap.set('.gsap-hero-dashboard', { opacity: 1, y: 0 });
        gsap.utils.toArray('.gsap-stagger-child').forEach((el) => gsap.set(el, { opacity: 1, y: 0 }));
        return;
      }

      // Hero entrance stagger
      const heroTl = gsap.timeline({ delay: 0.2 });
      heroTl
        .fromTo('.gsap-hero-badge',
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }
        )
        .fromTo('.gsap-hero-heading',
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 1, ease: 'power4.out' },
          '-=0.3'
        )
        .fromTo('.gsap-hero-body',
          { opacity: 0, y: 25 },
          { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' },
          '-=0.5'
        )
        .fromTo('.gsap-hero-ctas',
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' },
          '-=0.4'
        )
        .fromTo('.gsap-hero-dashboard',
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, duration: 1, ease: 'power4.out' },
          '-=0.6'
        );

      // Reveal on scroll — all gsap-reveal elements
      gsap.utils.toArray('.gsap-reveal').forEach((el) => {
        gsap.fromTo(el,
          { opacity: 0, y: 50 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              toggleActions: 'play none none reverse'
            }
          }
        );
      });

      // Stagger reveal for grid children
      gsap.utils.toArray('.gsap-stagger-parent').forEach((parent) => {
        const children = parent.querySelectorAll('.gsap-stagger-child');
        gsap.fromTo(children,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.12,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: parent,
              start: 'top 85%',
              toggleActions: 'play none none reverse'
            }
          }
        );
      });

    });

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  /* ── AI Demo Handlers ── */
  const handleAiOptimize = () => {
    if (aiScoring) return;
    setAiScoring(true);
    setTimeout(() => {
      setAiInput('Increase organic search engine visibility by 40% in Q3 by executing weekly technical SEO audits and implementing lazy-loading for all media assets.');
      setAiScore(94);
      setAiFeedback('Excellent SMART Goal. Fully quantified metrics, clear timeframe (Q3), and actionable weekly scope defined.');
      setAiScoring(false);
    }, 1800);
  };

  const resetAi = () => {
    setAiInput('I want to make the website faster.');
    setAiScore(38);
    setAiFeedback('Goal is too vague. Missing measurable metrics and specific timeframes.');
  };

  /* ── Helpers ── */
  const getAccent = (name) => accentMap[name] || accentMap.violet;
  const ws = WORKSPACES[activeWorkspace];
  const wsAccent = getAccent(ws.accent);

  const handleLaunch = () => {
    if (isAuthenticated) {
      const role = user?.role;
      navigate(role === 'admin' ? '/admin/dashboard' : role === 'manager' ? '/manager/dashboard' : '/employee/dashboard');
    } else {
      navigate('/login');
    }
  };

  /* ─── RENDER ──────────────────────────────────────────── */
  return (
    <div className={`relative min-h-screen font-sans antialiased transition-colors duration-500 ${
      darkMode
        ? 'bg-[#09090b] text-zinc-100'
        : 'bg-[#fafaf8] text-zinc-900'
    }`}>

      {/* ═══ BACKGROUND GRADIENT WASHES ═══ */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {darkMode ? (
          <>
            <div className="absolute -top-[20%] -right-[10%] w-[60%] h-[60%] rounded-full bg-amber-900/15 blur-[160px] animate-pulse" style={{ animationDuration: '8s' }} />
            <div className="absolute top-[40%] -left-[15%] w-[50%] h-[50%] rounded-full bg-violet-900/10 blur-[140px] animate-pulse" style={{ animationDuration: '12s' }} />
            <div className="absolute bottom-[5%] right-[5%] w-[40%] h-[40%] rounded-full bg-emerald-900/8 blur-[120px] animate-pulse" style={{ animationDuration: '10s' }} />
          </>
        ) : (
          <>
            <div className="absolute -top-[20%] -right-[10%] w-[60%] h-[60%] rounded-full bg-green-200/40 blur-[160px] animate-pulse" style={{ animationDuration: '8s' }} />
            <div className="absolute top-[40%] -left-[15%] w-[50%] h-[50%] rounded-full bg-violet-200/25 blur-[140px] animate-pulse" style={{ animationDuration: '12s' }} />
            <div className="absolute bottom-[5%] right-[5%] w-[40%] h-[40%] rounded-full bg-cyan-200/20 blur-[120px] animate-pulse" style={{ animationDuration: '10s' }} />
          </>
        )}
      </div>

      {/* ═══ SUBTLE DOT GRID ═══ */}
      <div className={`pointer-events-none fixed inset-0 z-0 ${
        darkMode
          ? 'bg-[radial-gradient(rgba(255,255,255,0.03)_1px,transparent_1px)]'
          : 'bg-[radial-gradient(rgba(0,0,0,0.04)_1px,transparent_1px)]'
      } bg-[size:28px_28px]`} />


      {/* ══════════════════════════════════════════════════
          NAVBAR
      ══════════════════════════════════════════════════ */}
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        navScrolled
          ? `${darkMode
              ? 'bg-[#09090b]/80 border-b border-zinc-800/60'
              : 'bg-[#fafaf8]/80 border-b border-zinc-200/80'
            } backdrop-blur-2xl shadow-sm`
          : 'bg-transparent border-b border-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <div
            className="flex items-center gap-2.5 cursor-pointer group"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <LogoMark size={32} className="transition-transform duration-300 group-hover:scale-110" />
            <span className={`text-base font-extrabold tracking-tight ${darkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>
              GoalFlow
            </span>
          </div>

          {/* Nav links */}
          <nav className={`hidden md:flex items-center gap-1 text-sm font-medium ${
            darkMode ? 'text-zinc-400' : 'text-zinc-500'
          }`}>
            {['Overview', 'Workspaces', 'AI Scorer', 'Analytics', 'Architecture', 'FAQ'].map(link => (
              <a
                key={link}
                href={`#${link.toLowerCase().replace(/\s+/g, '-')}`}
                className={`px-3 py-1.5 rounded-lg transition-all duration-200 ${
                  darkMode
                    ? 'hover:text-zinc-100 hover:bg-zinc-800/60'
                    : 'hover:text-zinc-900 hover:bg-zinc-100'
                }`}
              >
                {link}
              </a>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={toggleDarkMode}
              className={`p-2 rounded-lg transition-all duration-200 ${
                darkMode
                  ? 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60'
                  : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100'
              }`}
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <MagneticButton
              onClick={handleLaunch}
              strength={0.25}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors duration-300 ${
                darkMode
                  ? 'bg-zinc-100 text-zinc-900 hover:bg-white shadow-lg shadow-white/5'
                  : 'bg-zinc-900 text-white hover:bg-zinc-800 shadow-lg shadow-zinc-900/10'
              }`}
            >
              {isAuthenticated ? 'Go to App' : 'Live Demo'}
              <ArrowRight size={14} className="inline ml-1.5 -mt-0.5" />
            </MagneticButton>
          </div>
        </div>
      </header>


      {/* ══════════════════════════════════════════════════
          HERO
      ══════════════════════════════════════════════════ */}
      <section ref={heroRef} className="relative z-10 min-h-screen flex items-center pt-24 pb-16">
        {/* 3D background objects */}
        <OrbitRings
          size={130}
          darkMode={darkMode}
          spin={!prefersReducedMotion}
          className="hidden lg:block absolute left-[42%] top-[14%] opacity-70"
        />
        <WireCube
          size={64}
          darkMode={darkMode}
          spin={!prefersReducedMotion}
          duration={36}
          className="hidden lg:block absolute left-[4%] bottom-[14%] opacity-50"
        />
        <div className="w-full">
          <div className="max-w-7xl mx-auto px-6 w-full grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">

            {/* Left: Copy */}
            <div className="space-y-8 max-w-xl">
              <div className="gsap-hero-badge">
                <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-bold tracking-widest uppercase border ${
                  darkMode
                    ? 'border-zinc-700/60 text-zinc-400 bg-zinc-800/40'
                    : 'border-zinc-200 text-zinc-500 bg-zinc-100/60'
                }`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Real-Time OKR Platform
                </span>
              </div>

              <h1 className="gsap-hero-heading text-4xl sm:text-5xl lg:text-6xl xl:text-7xl leading-[1.08] tracking-tight">
                <span className="font-extrabold block">Align in</span>
                <span className="font-extrabold block">Real-Time.</span>
                <span className="block mt-1" style={{ fontFamily: "'Playfair Display', serif", fontStyle: 'italic', fontWeight: 400 }}>
                  <span className={darkMode ? 'text-zinc-400' : 'text-zinc-500'}>Execute with Flow.</span>
                </span>
              </h1>

              <p className={`gsap-hero-body text-base sm:text-lg leading-relaxed max-w-lg ${
                darkMode ? 'text-zinc-400' : 'text-zinc-500'
              }`}>
                Stop letting OKRs sit in static documents. GoalFlow integrates your daily achievements directly with organizational momentum using live WebSocket feeds, AI-driven goal refinement, and illuminated analytics.
              </p>

              <div className="gsap-hero-ctas flex flex-wrap items-center gap-4">
                <MagneticButton
                  onClick={handleLaunch}
                  className={`group px-6 py-3 rounded-xl text-sm font-semibold transition-colors duration-300 ${
                    darkMode
                      // NOTE: never use raw `bg-white` here — globals.css remaps
                      // `.dark .bg-white` to a dark surface (!important), which
                      // made this button invisible in dark mode.
                      ? 'bg-zinc-100 text-zinc-900 hover:bg-zinc-200 shadow-xl shadow-white/10'
                      : 'bg-zinc-900 text-white hover:bg-zinc-800 shadow-xl shadow-zinc-900/20'
                  }`}
                >
                  {isAuthenticated ? 'Open Dashboard' : 'Start Free Sandbox'}
                  <ArrowRight size={15} className="inline ml-2 -mt-0.5 transition-transform group-hover:translate-x-0.5" />
                </MagneticButton>
                <a
                  href="#overview"
                  className={`px-5 py-3 rounded-xl text-sm font-semibold border transition-all duration-300 ${
                    darkMode
                      ? 'border-zinc-700/60 text-zinc-300 hover:bg-zinc-800/50 hover:border-zinc-600'
                      : 'border-zinc-200 text-zinc-600 hover:bg-zinc-100 hover:border-zinc-300'
                  }`}
                >
                  Explore Features
                </a>
              </div>
            </div>

            {/* Right: Animated Product Tour */}
            <div className="gsap-hero-dashboard hidden lg:block">
              <div
                className={`rounded-2xl p-3 border shadow-2xl ${
                  darkMode
                    ? 'bg-[#111113]/90 border-zinc-800/60 shadow-black/30'
                    : 'bg-white/90 border-zinc-200 shadow-zinc-200/50'
                }`}
              >
                <HeroDemo darkMode={darkMode} />
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* ══════════════════════════════════════════════════
          STATS BAR
      ══════════════════════════════════════════════════ */}
      <section className="relative z-10 gsap-reveal">
        <div className={`max-w-5xl mx-auto px-6 py-16 border-t border-b ${
          darkMode ? 'border-zinc-800/60' : 'border-zinc-200'
        }`}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {STATS.map((stat, i) => (
              <div key={i} className="text-center">
                <CountUp
                  end={stat.end}
                  decimals={stat.decimals || 0}
                  prefix={stat.prefix || ''}
                  suffix={stat.suffix || ''}
                  className={`block text-3xl sm:text-4xl font-black tracking-tight ${darkMode ? 'text-zinc-100' : 'text-zinc-900'}`}
                />
                <div className={`text-sm mt-1 font-medium ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* ══════════════════════════════════════════════════
          OVERVIEW / PROBLEM
      ══════════════════════════════════════════════════ */}
      <section id="overview" className="relative z-10 py-32 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-20 gsap-reveal">
            <span className={`text-[11px] font-bold tracking-widest uppercase ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
              The Problem
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight mt-4">
              Why Traditional OKRs{' '}
              <span style={{ fontFamily: "'Playfair Display', serif", fontStyle: 'italic', fontWeight: 400 }}>
                Fail Your Team
              </span>
            </h2>
            <p className={`text-base mt-4 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
              Goal-setting shouldn't feel like compliance. Here's what breaks.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 gsap-stagger-parent">
            {PROBLEMS.map((problem, i) => (
              <div
                key={i}
                className={`gsap-stagger-child group p-8 rounded-2xl border transition-all duration-300 ${
                  darkMode
                    ? 'border-zinc-800/60 bg-zinc-900/30 hover:border-zinc-700/80 hover:bg-zinc-900/60'
                    : 'border-zinc-200 bg-white hover:border-zinc-300 hover:shadow-lg hover:shadow-zinc-100'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-6 ${
                  darkMode ? 'bg-zinc-800/60 text-zinc-400' : 'bg-zinc-100 text-zinc-500'
                }`}>
                  <problem.icon size={18} />
                </div>
                <h3 className="text-lg font-bold mb-3">{problem.title}</h3>
                <p className={`text-sm leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  {problem.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* ══════════════════════════════════════════════════
          CORE PILLARS
      ══════════════════════════════════════════════════ */}
      <section className="relative z-10 py-32 px-6">
        <WireCube
          size={96}
          darkMode={darkMode}
          spin={!prefersReducedMotion}
          className="hidden lg:block absolute right-[5%] top-20 opacity-60"
        />
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-20 gsap-reveal">
            <span className={`text-[11px] font-bold tracking-widest uppercase ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
              The GoalFlow Framework
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight mt-4">
              Continuous momentum,{' '}
              <span style={{ fontFamily: "'Playfair Display', serif", fontStyle: 'italic', fontWeight: 400 }}>
                powered by live architecture
              </span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6 gsap-stagger-parent">
            {PILLARS.map((pillar, i) => {
              const accent = getAccent(pillar.accent);
              return (
                <div
                  key={i}
                  className={`gsap-stagger-child group p-8 rounded-2xl border transition-all duration-300 relative overflow-hidden ${
                    darkMode
                      ? 'border-zinc-800/60 bg-zinc-900/30 hover:border-zinc-700/80'
                      : 'border-zinc-200 bg-white hover:border-zinc-300 hover:shadow-lg'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-6 ${accent.bg} ${accent.text}`}>
                    <pillar.icon size={18} />
                  </div>
                  <div className={`text-[10px] font-bold tracking-widest uppercase mb-2 ${accent.text}`}>
                    {pillar.subtitle}
                  </div>
                  <h3 className="text-lg font-bold mb-3">{pillar.title}</h3>
                  <p className={`text-sm leading-relaxed mb-6 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                    {pillar.desc}
                  </p>
                  <div className={`flex items-baseline gap-2 pt-4 border-t ${darkMode ? 'border-zinc-800/60' : 'border-zinc-100'}`}>
                    <CountUp
                      end={pillar.metric.end}
                      decimals={pillar.metric.decimals || 0}
                      prefix={pillar.metric.prefix || ''}
                      suffix={pillar.metric.suffix || ''}
                      duration={1.2}
                      className={`text-2xl font-black ${accent.text}`}
                    />
                    <span className={`text-xs ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>{pillar.metricLabel}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>


      {/* ══════════════════════════════════════════════════
          WORKSPACES (TABBED)
      ══════════════════════════════════════════════════ */}
      <section id="workspaces" className="relative z-10 py-32 px-6 overflow-hidden">
        {/* Ambient glow that shifts to the active workspace's accent color */}
        <div className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center">
          {Object.entries(WORKSPACES).map(([key, workspace]) => (
            <motion.div
              key={key}
              className={`absolute w-[55%] h-[55%] rounded-full blur-[150px] ${workspaceGlow[workspace.accent][darkMode ? 'dark' : 'light']}`}
              animate={{ opacity: activeWorkspace === key ? 1 : 0 }}
              transition={{ duration: prefersReducedMotion ? 0 : 0.7, ease: 'easeInOut' }}
            />
          ))}
        </div>

        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16 gsap-reveal">
            <span className={`text-[11px] font-bold tracking-widest uppercase ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
              Role-Based Workspaces
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight mt-4">
              One app.{' '}
              <span style={{ fontFamily: "'Playfair Display', serif", fontStyle: 'italic', fontWeight: 400 }}>
                Three seamless experiences
              </span>
            </h2>
          </div>

          {/* Tab selector */}
          <div className="flex justify-center mb-16 gsap-reveal">
            <div className={`inline-flex rounded-xl p-1 border ${
              darkMode ? 'bg-zinc-900/50 border-zinc-800/60' : 'bg-zinc-100 border-zinc-200'
            }`}>
              {Object.entries(WORKSPACES).map(([key, workspace]) => {
                const isActive = activeWorkspace === key;
                return (
                  <button
                    key={key}
                    onClick={() => setActiveWorkspace(key)}
                    className={`relative px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 ${
                      isActive
                        ? `${darkMode ? 'bg-zinc-800 text-zinc-100 shadow-lg' : 'bg-white text-zinc-900 shadow-md'}`
                        : `${darkMode ? 'text-zinc-400 hover:text-zinc-200' : 'text-zinc-500 hover:text-zinc-700'}`
                    }`}
                  >
                    {key.charAt(0).toUpperCase() + key.slice(1)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeWorkspace}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
              className="grid lg:grid-cols-2 gap-12 items-center"
            >
              {/* Left: description */}
              <div className="space-y-6">
                <span className={`text-[10px] font-extrabold tracking-widest uppercase px-3 py-1.5 rounded-full ${wsAccent.bg} ${wsAccent.text}`}>
                  {ws.badge}
                </span>
                <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-4">
                  {ws.title}
                </h3>
                <p className={`text-sm leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  {ws.desc}
                </p>
                <div className="space-y-3 pt-2">
                  {ws.points.map((pt, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <CheckCircle2 size={15} className={`${wsAccent.text} mt-0.5 shrink-0`} />
                      <span className={`text-sm ${darkMode ? 'text-zinc-300' : 'text-zinc-600'}`}>{pt}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: mockup panel */}
              <div style={{ perspective: '1000px' }}>
              <div
                ref={panelTilt.setRef}
                onMouseMove={panelTilt.onMouseMove}
                onMouseLeave={panelTilt.onMouseLeave}
                style={{ ...panelTilt.style, transformStyle: 'preserve-3d' }}
                className={`p-6 rounded-2xl border shadow-xl ${
                darkMode
                  ? `bg-zinc-900/40 ${wsAccent.border} shadow-black/20`
                  : `bg-white ${wsAccent.border} shadow-zinc-100`
              }`}>
                <div className={`flex items-center justify-between border-b pb-4 mb-5 ${
                  darkMode ? 'border-zinc-800/40' : 'border-zinc-100'
                }`}>
                  <span className={`text-sm font-bold ${darkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>
                    {ws.mockup.header}
                  </span>
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${wsAccent.text}`}>
                    {ws.mockup.status}
                  </span>
                </div>

                <div className="space-y-4">
                  {ws.mockup.items.map((item, i) => {
                    const itemAccent = getAccent(item.color);
                    return (
                      <div key={i} className={`p-4 rounded-xl border ${
                        darkMode ? 'border-zinc-800/40 bg-zinc-900/20' : 'border-zinc-100 bg-zinc-50'
                      } ${item.blocked ? (darkMode ? 'border-rose-500/20 bg-rose-500/5' : 'border-rose-200 bg-rose-50') : ''}`}>
                        <div className="flex items-center justify-between mb-2">
                          <h4 className={`text-xs font-bold ${darkMode ? 'text-zinc-200' : 'text-zinc-800'}`}>{item.name}</h4>
                          {item.blocked && (
                            <span className="text-[9px] px-2 py-0.5 bg-rose-500/10 text-rose-400 font-bold rounded">Blocked</span>
                          )}
                          {item.locked && (
                            <span className="text-[9px] px-2 py-0.5 bg-emerald-500/10 text-emerald-400 font-bold rounded">Locked</span>
                          )}
                        </div>
                        {item.blocked && (
                          <p className={`text-[10px] mb-2 flex items-center gap-1 ${darkMode ? 'text-rose-300/80' : 'text-rose-500'}`}>
                            <AlertTriangle size={10} className="shrink-0" /> {item.blocker}
                          </p>
                        )}
                        {!item.blocked && (
                          <div className="flex items-center gap-3">
                            <div className={`flex-1 h-1.5 rounded-full overflow-hidden ${darkMode ? 'bg-zinc-800' : 'bg-zinc-200'}`}>
                              <motion.div
                                className={`h-full rounded-full bg-gradient-to-r ${itemAccent.gradient}`}
                                initial={{ width: 0 }}
                                animate={{ width: `${item.progress}%` }}
                                transition={{ duration: prefersReducedMotion ? 0 : 0.8, delay: i * 0.08, ease: [0.4, 0, 0.2, 1] }}
                              />
                            </div>
                            <span className={`text-[10px] font-bold ${itemAccent.text}`}>{item.progress}%</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>


      {/* ══════════════════════════════════════════════════
          AI EXPERIENCE
      ══════════════════════════════════════════════════ */}
      <section id="ai-scorer" className="relative z-10 py-32 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16 gsap-reveal">
            <span className={`text-[11px] font-bold tracking-widest uppercase ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
              Llama 3.1 OKR Assistant
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight mt-4">
              Write better goals.{' '}
              <span style={{ fontFamily: "'Playfair Display', serif", fontStyle: 'italic', fontWeight: 400 }}>
                Automatically.
              </span>
            </h2>
            <p className={`text-base mt-4 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
              Input a raw goal. Let GoalFlow's integrated LLM analyze, score, and rewrite it into a solid, measurable SMART goal.
            </p>
          </div>

          <div className={`gsap-reveal p-8 rounded-2xl border grid md:grid-cols-2 gap-8 ${
            darkMode
              ? 'border-zinc-800/60 bg-zinc-900/30'
              : 'border-zinc-200 bg-white shadow-lg shadow-zinc-100'
          }`}>
            {/* Input side */}
            <div className="space-y-5">
              <div className="space-y-2">
                <label className={`text-[11px] font-bold uppercase tracking-wider ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  Draft Goal Objective
                </label>
                <textarea
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  rows={4}
                  className={`w-full p-4 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 resize-none transition-all ${
                    darkMode
                      ? 'bg-zinc-900/60 border border-zinc-800/60 text-zinc-100 focus:ring-violet-500/40 focus:border-violet-500/40'
                      : 'bg-zinc-50 border border-zinc-200 text-zinc-900 focus:ring-violet-500/30 focus:border-violet-400'
                  }`}
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleAiOptimize}
                  disabled={aiScoring}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-violet-500 to-indigo-500 text-white hover:opacity-90 transition-all duration-300 disabled:opacity-50"
                >
                  {aiScoring ? (
                    <span className="flex items-center gap-2">
                      <RefreshCw size={14} className="animate-spin" /> Scoring...
                    </span>
                  ) : 'Optimize with AI'}
                </button>
                <button
                  onClick={resetAi}
                  className={`px-4 py-2.5 rounded-xl text-sm font-medium border transition-all ${
                    darkMode
                      ? 'border-zinc-800/60 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
                      : 'border-zinc-200 text-zinc-500 hover:text-zinc-700 hover:border-zinc-300'
                  }`}
                >
                  Reset
                </button>
              </div>
            </div>

            {/* Score side */}
            <div className={`flex flex-col justify-between md:border-l md:pl-8 ${
              darkMode ? 'border-zinc-800/40' : 'border-zinc-100'
            }`}>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className={`text-[11px] font-bold uppercase tracking-wider ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                    AI Evaluation Score
                  </span>
                  <span className={`text-lg font-black px-3 py-1 rounded-lg ${
                    aiScore > 80
                      ? 'text-emerald-400 bg-emerald-500/10'
                      : 'text-amber-400 bg-amber-500/10'
                  }`}>
                    {aiScore}%
                  </span>
                </div>

                {/* Score bar */}
                <div className={`w-full h-2 rounded-full overflow-hidden ${darkMode ? 'bg-zinc-800' : 'bg-zinc-200'}`}>
                  <motion.div
                    className={`h-full rounded-full ${
                      aiScore > 80
                        ? 'bg-gradient-to-r from-emerald-500 to-emerald-400'
                        : 'bg-gradient-to-r from-amber-500 to-amber-400'
                    }`}
                    animate={{ width: `${aiScore}%` }}
                    transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
                  />
                </div>

                <p className={`text-sm font-medium leading-relaxed ${darkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
                  "{aiFeedback}"
                </p>
              </div>

              <div className={`text-[10px] border-t pt-4 mt-6 ${
                darkMode ? 'text-zinc-500 border-zinc-800/40' : 'text-zinc-400 border-zinc-100'
              }`}>
                * Powered by Groq stateless Llama-3.1-8b-instant
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* ══════════════════════════════════════════════════
          REAL-TIME COLLABORATION
      ══════════════════════════════════════════════════ */}
      <section className="relative z-10 py-32 px-6">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          <div className="gsap-reveal space-y-6">
            <span className={`text-[11px] font-bold tracking-widest uppercase ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
              Socket.io Core
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Live collaboration.{' '}
              <span style={{ fontFamily: "'Playfair Display', serif", fontStyle: 'italic', fontWeight: 400 }}>
                Zero latency.
              </span>
            </h2>
            <p className={`text-sm leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
              When an employee posts a key result check-in, GoalFlow establishes targeted Socket.io tunnels to immediately pipe alerts to the reporting manager's workspace.
            </p>
            <div className="space-y-3 pt-2">
              {[
                'Immediate push notification alerts on comments and status updates',
                'No browser refresh required — scores sync in real-time',
                'Bidirectional event streaming for instant coordination'
              ].map((pt, i) => (
                <div key={i} className="flex items-start gap-3">
                  <Check size={14} className="text-cyan-400 mt-0.5 shrink-0" />
                  <span className={`text-sm ${darkMode ? 'text-zinc-300' : 'text-zinc-600'}`}>{pt}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Live relay visualization */}
          <div className={`gsap-reveal p-6 sm:p-8 rounded-2xl border ${
            darkMode
              ? 'border-zinc-800/60 bg-zinc-900/30'
              : 'border-zinc-200 bg-white'
          }`}>
            {/* Relay row: Employee → Socket.io → Manager */}
            <div className="flex items-center">
              {/* Employee card */}
              <div className={`w-[130px] shrink-0 rounded-xl border p-3.5 ${
                darkMode ? 'bg-zinc-900/60 border-zinc-800/60' : 'bg-zinc-50 border-zinc-200'
              }`}>
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-cyan-600 flex items-center justify-center text-[10px] font-black text-white">PN</div>
                <p className={`text-xs font-bold mt-2.5 ${darkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>Priya N.</p>
                <p className={`text-[10px] ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Employee</p>
                <p className="text-[10px] font-semibold text-cyan-400 mt-2 flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full bg-cyan-400 ${prefersReducedMotion ? '' : 'animate-pulse'}`} />
                  Logs check-in · 72%
                </p>
              </div>

              {/* Beam 1 */}
              <div className="relative flex-1 h-px mx-1 bg-gradient-to-r from-cyan-500/50 to-violet-500/50">
                {!prefersReducedMotion && (
                  <motion.span
                    className="absolute -top-[3px] w-[7px] h-[7px] rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.9)]"
                    animate={{ left: ['0%', '96%'], opacity: [0, 1, 1, 0] }}
                    transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 1.2, ease: 'easeInOut', times: [0, 0.15, 0.85, 1] }}
                  />
                )}
              </div>

              {/* Relay chip */}
              <div className={`relative shrink-0 rounded-xl border px-3 py-2.5 text-center ${
                darkMode ? 'bg-zinc-900/80 border-violet-500/30' : 'bg-white border-violet-300/60 shadow-md shadow-violet-100'
              }`}>
                {!prefersReducedMotion && (
                  <motion.span
                    className="absolute inset-0 rounded-xl border border-violet-400/40"
                    animate={{ opacity: [0.6, 0], scale: [1, 1.18] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
                  />
                )}
                <Zap size={14} className="text-violet-400 mx-auto" />
                <p className={`text-[10px] font-bold mt-1 ${darkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>Socket.io</p>
                <p className={`text-[9px] ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>event relay</p>
              </div>

              {/* Beam 2 */}
              <div className="relative flex-1 h-px mx-1 bg-gradient-to-r from-violet-500/50 to-emerald-500/50">
                {!prefersReducedMotion && (
                  <motion.span
                    className="absolute -top-[3px] w-[7px] h-[7px] rounded-full bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.9)]"
                    animate={{ left: ['0%', '96%'], opacity: [0, 1, 1, 0] }}
                    transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 1.2, delay: 0.7, ease: 'easeInOut', times: [0, 0.15, 0.85, 1] }}
                  />
                )}
              </div>

              {/* Manager card */}
              <div className={`w-[130px] shrink-0 rounded-xl border p-3.5 ${
                darkMode ? 'bg-zinc-900/60 border-zinc-800/60' : 'bg-zinc-50 border-zinc-200'
              }`}>
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center text-[10px] font-black text-white">SK</div>
                <p className={`text-xs font-bold mt-2.5 ${darkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>Sarah K.</p>
                <p className={`text-[10px] ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Manager</p>
                <p className="text-[10px] font-semibold text-emerald-400 mt-2 flex items-center gap-1.5">
                  <Bell size={10} />
                  Notified · just now
                </p>
              </div>
            </div>

            {/* Live event feed */}
            <div className={`mt-6 rounded-xl border overflow-hidden ${
              darkMode ? 'border-zinc-800/60' : 'border-zinc-200'
            }`}>
              <div className={`px-4 py-2.5 flex items-center justify-between border-b ${
                darkMode ? 'border-zinc-800/60 bg-zinc-900/50' : 'border-zinc-100 bg-zinc-50'
              }`}>
                <span className={`text-[10px] font-bold uppercase tracking-wider ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  Live Event Stream
                </span>
                <span className="text-[9px] font-bold bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded inline-flex items-center gap-1">
                  <span className={`w-1 h-1 rounded-full bg-emerald-400 ${prefersReducedMotion ? '' : 'animate-pulse'}`} /> Connected
                </span>
              </div>
              {[
                { evt: 'checkin:logged', route: 'Priya → server', ms: '12ms', dot: 'bg-cyan-400', text: 'text-cyan-400' },
                { evt: 'notification:new', route: 'server → Sarah', ms: '87ms', dot: 'bg-violet-400', text: 'text-violet-400' },
                { evt: 'dashboard:sync', route: 'broadcast → team', ms: '94ms', dot: 'bg-emerald-400', text: 'text-emerald-400' },
              ].map((row, i) => (
                <div
                  key={row.evt}
                  className={`relative px-4 py-3 flex items-center justify-between gap-3 ${
                    i > 0 ? (darkMode ? 'border-t border-zinc-800/40' : 'border-t border-zinc-100') : ''
                  }`}
                >
                  {!prefersReducedMotion && (
                    <motion.div
                      className={`absolute inset-0 ${darkMode ? 'bg-zinc-100/[0.04]' : 'bg-zinc-900/[0.03]'}`}
                      animate={{ opacity: [0, 1, 0] }}
                      transition={{ duration: 1.1, repeat: Infinity, repeatDelay: 2.2, delay: i * 1.1, ease: 'easeInOut' }}
                    />
                  )}
                  <div className="relative flex items-center gap-2.5 min-w-0">
                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${row.dot}`} />
                    <span className={`text-[11px] font-mono font-semibold ${row.text}`}>{row.evt}</span>
                    <span className={`text-[10px] truncate ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>{row.route}</span>
                  </div>
                  <span className={`relative text-[9px] font-bold px-2 py-0.5 rounded shrink-0 ${
                    darkMode ? 'bg-zinc-800/80 text-zinc-300' : 'bg-zinc-100 text-zinc-600'
                  }`}>
                    {row.ms}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>


      {/* ══════════════════════════════════════════════════
          ANALYTICS
      ══════════════════════════════════════════════════ */}
      <section id="analytics" className="relative z-10 py-32 px-6">
        <OrbitRings
          size={110}
          darkMode={darkMode}
          spin={!prefersReducedMotion}
          duration={40}
          className="hidden lg:block absolute left-[3%] top-28 opacity-60"
        />
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16 gsap-reveal">
            <span className={`text-[11px] font-bold tracking-widest uppercase ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
              3D Visualization
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight mt-4">
              Illuminated{' '}
              <span style={{ fontFamily: "'Playfair Display', serif", fontStyle: 'italic', fontWeight: 400 }}>
                velocity charts
              </span>
            </h2>
            <p className={`text-base mt-4 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
              Custom SVG filters and linear gradients display organization performance trajectory.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 gsap-stagger-parent">
            {/* KPI sidebar */}
            <div className="md:col-span-1 flex flex-col gap-4">
              <div className={`gsap-stagger-child p-6 rounded-2xl border ${
                darkMode ? 'border-zinc-800/60 bg-zinc-900/30' : 'border-zinc-200 bg-white'
              }`}>
                <span className={`text-[10px] font-bold block uppercase tracking-wider ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
                  This Quarter's Alignment Score
                </span>
                <h3 className="text-3xl font-black mt-1"><CountUp end={92.4} decimals={1} suffix="%" /></h3>
                <p className="text-[11px] text-emerald-400 flex items-center gap-1 mt-1">
                  <TrendingUp size={11} /> +2.5% increase QOQ
                </p>
              </div>

              <div className={`gsap-stagger-child p-6 rounded-2xl border ${
                darkMode ? 'border-zinc-800/60 bg-zinc-900/30' : 'border-zinc-200 bg-white'
              }`}>
                <span className={`text-[10px] font-bold block uppercase tracking-wider ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
                  Goal Completion Count
                </span>
                <h3 className="text-3xl font-black mt-1"><CountUp end={48} /></h3>
                <p className="text-[11px] text-emerald-400 flex items-center gap-1 mt-1">
                  <TrendingUp size={11} /> 94% on-target completion
                </p>
              </div>

              <div className={`gsap-stagger-child p-6 rounded-2xl border ${
                darkMode ? 'border-zinc-800/60 bg-zinc-900/30' : 'border-zinc-200 bg-white'
              }`}>
                <span className={`text-[10px] font-bold block uppercase tracking-wider ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
                  Active Users
                </span>
                <h3 className="text-3xl font-black mt-1"><CountUp end={127} /></h3>
                <p className="text-[11px] text-cyan-400 flex items-center gap-1 mt-1">
                  <Activity size={11} /> Across 3 workspaces
                </p>
              </div>
            </div>

            {/* Recharts area chart — mounts when scrolled into view so the
                line draws itself in front of the visitor */}
            <div
              ref={chartRef}
              className={`gsap-stagger-child md:col-span-2 p-6 rounded-2xl border min-h-[320px] ${
                darkMode ? 'border-zinc-800/60 bg-zinc-900/30' : 'border-zinc-200 bg-white'
              }`}
            >
              <div className="h-[280px]">
                {chartInView && (
                  <ResponsiveContainer width="100%" height={280}>
                    <AreaChart data={ANALYTICS_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="name" stroke={darkMode ? '#3f3f46' : '#d4d4d8'} fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis stroke={darkMode ? '#3f3f46' : '#d4d4d8'} fontSize={11} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{
                          background: darkMode ? '#18181b' : '#ffffff',
                          borderColor: darkMode ? '#27272a' : '#e5e5e5',
                          borderRadius: '10px',
                          fontSize: '12px',
                          color: darkMode ? '#fafafa' : '#18181b',
                          boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="score"
                        stroke="#8b5cf6"
                        strokeWidth={2.5}
                        fillOpacity={1}
                        fill="url(#colorScore)"
                        isAnimationActive={!prefersReducedMotion}
                        animationDuration={1400}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>

          {/* Real differentiators: contribution heatmap, at-risk prediction, cycle history */}
          <div className="grid md:grid-cols-3 gap-6 gsap-stagger-parent mt-6">
            <div className={`gsap-stagger-child p-6 rounded-2xl border ${
              darkMode ? 'border-zinc-800/60 bg-zinc-900/30' : 'border-zinc-200 bg-white'
            }`}>
              <div className="flex items-center gap-2 mb-4">
                <Flame size={14} className="text-emerald-400" />
                <span className={`text-[10px] font-bold uppercase tracking-wider ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  Contribution Heatmap
                </span>
              </div>
              <motion.div
                className="grid grid-cols-[repeat(13,minmax(0,1fr))] gap-[3px]"
                initial={prefersReducedMotion ? false : 'hidden'}
                whileInView="show"
                viewport={{ once: true, amount: 0.5 }}
                variants={{ show: { transition: { staggerChildren: 0.008 } } }}
              >
                {HEATMAP_CELLS.map((v, i) => (
                  <motion.div
                    key={i}
                    className={`w-2.5 h-2.5 rounded-sm ${heatmapColorClass(v, darkMode)}`}
                    variants={{
                      hidden: { opacity: 0, scale: 0.4 },
                      show: { opacity: 1, scale: 1, transition: { duration: 0.25 } }
                    }}
                  />
                ))}
              </motion.div>
              <p className={`text-[11px] mt-3 ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Check-in activity, last 90 days</p>
            </div>

            <div className={`gsap-stagger-child p-6 rounded-2xl border ${
              darkMode ? 'border-zinc-800/60 bg-zinc-900/30' : 'border-zinc-200 bg-white'
            }`}>
              <div className="flex items-center gap-2 mb-4">
                <Radar size={14} className="text-rose-400" />
                <span className={`text-[10px] font-bold uppercase tracking-wider ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  At-Risk Prediction
                </span>
              </div>
              <div className="space-y-3">
                {AT_RISK_MOCK.map((emp, i) => (
                  <motion.div
                    key={emp.name}
                    className="flex items-center justify-between"
                    initial={prefersReducedMotion ? false : { opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.6 }}
                    transition={{ delay: i * 0.12, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <span className={`text-xs font-medium ${darkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>{emp.name}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      emp.risk === 'high' ? 'bg-rose-500/10 text-rose-400' : 'bg-amber-500/10 text-amber-400'
                    }`}>
                      {emp.projected}% projected
                    </span>
                  </motion.div>
                ))}
              </div>
              <p className={`text-[11px] mt-4 ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>Projected vs. cycle time elapsed</p>
            </div>

            <div className={`gsap-stagger-child p-6 rounded-2xl border ${
              darkMode ? 'border-zinc-800/60 bg-zinc-900/30' : 'border-zinc-200 bg-white'
            }`}>
              <div className="flex items-center gap-2 mb-4">
                <BarChart3 size={14} className="text-cyan-400" />
                <span className={`text-[10px] font-bold uppercase tracking-wider ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  Cycle-over-Cycle
                </span>
              </div>
              <div className="flex items-end gap-2 h-24">
                {CYCLE_HISTORY_MOCK.map((c, i) => (
                  <div key={c.label} className="flex-1 h-full flex flex-col items-center gap-1.5">
                    {/* Fixed-height track so the % bar heights actually differ */}
                    <div className="w-full flex-1 flex items-end">
                      <motion.div
                        className="w-full rounded-t bg-gradient-to-t from-cyan-500/70 to-cyan-400"
                        initial={prefersReducedMotion ? { height: `${c.score}%` } : { height: '4%' }}
                        whileInView={{ height: `${c.score}%` }}
                        viewport={{ once: true, amount: 0.6 }}
                        transition={{ duration: prefersReducedMotion ? 0 : 0.7, delay: i * 0.1, ease: [0.4, 0, 0.2, 1] }}
                      />
                    </div>
                    <span className={`text-[9px] font-semibold ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>{c.label}</span>
                  </div>
                ))}
              </div>
              <p className={`text-[11px] mt-3 ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>One employee's score across quarters</p>
            </div>
          </div>
        </div>
      </section>


      {/* ══════════════════════════════════════════════════
          ARCHITECTURE
      ══════════════════════════════════════════════════ */}
      <section id="architecture" className="relative z-10 py-32 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <div className="mb-16 gsap-reveal">
            <span className={`text-[11px] font-bold tracking-widest uppercase ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
              Under the Hood
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight mt-4">
              Built to move goals,{' '}
              <span style={{ fontFamily: "'Playfair Display', serif", fontStyle: 'italic', fontWeight: 400 }}>
                not paperwork
              </span>
            </h2>
            <p className={`text-base mt-4 max-w-lg mx-auto ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
              One live pipeline carries every goal from keystroke to approval — running on a production-grade stack.
            </p>
          </div>

          <div className={`gsap-reveal relative overflow-hidden p-6 sm:p-10 rounded-2xl border ${
            darkMode ? 'border-zinc-800/60 bg-zinc-900/30' : 'border-zinc-200 bg-white'
          }`}>
            {/* Inner ambient glow */}
            <div className={`pointer-events-none absolute -top-1/2 left-1/2 -translate-x-1/2 w-[70%] h-[100%] rounded-full blur-[100px] ${
              darkMode ? 'bg-violet-600/10' : 'bg-violet-300/20'
            }`} />

            <div className="relative flex flex-col md:flex-row items-stretch md:items-center gap-3">
              {[
                { name: 'React UI', role: 'Interface', icon: Atom, accent: 'violet' },
                { name: 'Express', role: 'REST API', icon: Server, accent: 'indigo' },
                { name: 'Socket.io', role: 'Event Relay', icon: Zap, accent: 'cyan' },
                { name: 'MongoDB', role: 'Persistence', icon: Database, accent: 'emerald' },
                { name: 'Llama AI', role: 'SMART Scoring', icon: Brain, accent: 'amber' }
              ].map((node, i, arr) => {
                const accent = getAccent(node.accent);
                const next = i < arr.length - 1 ? getAccent(arr[i + 1].accent) : null;
                return (
                  <div key={node.name} className="contents">
                    <div className={`flex-1 rounded-xl border p-4 text-center transition-colors duration-300 ${
                      darkMode
                        ? `bg-zinc-900/60 ${accent.border} hover:bg-zinc-900`
                        : `bg-zinc-50/80 ${accent.border} hover:bg-white hover:shadow-md`
                    }`}>
                      <div className={`w-10 h-10 mx-auto rounded-lg flex items-center justify-center ${accent.bg} ${accent.text}`}>
                        <node.icon size={18} />
                      </div>
                      <p className={`text-xs font-bold mt-2.5 ${darkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>
                        {node.name}
                      </p>
                      <p className={`text-[10px] mt-0.5 font-medium ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
                        {node.role}
                      </p>
                    </div>

                    {/* Beam to the next stage */}
                    {next && (
                      <div className="hidden md:block relative h-px w-6 lg:w-10 shrink-0 bg-gradient-to-r from-zinc-500/40 to-zinc-500/40">
                        {!prefersReducedMotion && (
                          <motion.span
                            className={`absolute -top-[2.5px] w-[6px] h-[6px] rounded-full ${accent.dot} shadow-[0_0_6px_currentColor]`}
                            animate={{ left: ['-10%', '100%'], opacity: [0, 1, 1, 0] }}
                            transition={{ duration: 1.1, repeat: Infinity, repeatDelay: 3.4, delay: i * 1.1, ease: 'easeInOut', times: [0, 0.2, 0.8, 1] }}
                          />
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <p className={`relative mt-6 text-center text-xs ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
              A goal travels the full pipeline — keystroke to approved, scored and synced — in under 100ms.
            </p>
          </div>

          {/* Tech chips — the stack that runs the pipeline above */}
          <div className="flex flex-wrap justify-center gap-3 gsap-stagger-parent mt-8">
            {TECH_STACK.map((tech, i) => (
              <div
                key={i}
                className={`gsap-stagger-child px-5 py-3 rounded-xl border text-sm font-medium transition-all duration-300 flex items-center gap-2 ${
                  darkMode
                    ? 'border-zinc-800/60 bg-zinc-900/30 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800/50'
                    : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:shadow-md'
                }`}
              >
                <tech.icon size={15} className={darkMode ? 'text-violet-400' : 'text-violet-500'} />
                {tech.name}
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* ══════════════════════════════════════════════════
          FAQ
      ══════════════════════════════════════════════════ */}
      <section id="faq" className="relative z-10 py-32 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16 gsap-reveal">
            <span className={`text-[11px] font-bold tracking-widest uppercase ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
              Help Center
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight mt-4">
              Frequently Asked{' '}
              <span style={{ fontFamily: "'Playfair Display', serif", fontStyle: 'italic', fontWeight: 400 }}>
                Questions
              </span>
            </h2>
          </div>

          <div className="space-y-3 gsap-reveal">
            {FAQ_ITEMS.map((faq, idx) => (
              <div
                key={idx}
                className={`rounded-2xl border overflow-hidden transition-colors duration-300 ${
                  darkMode
                    ? `border-zinc-800/60 ${activeFaq === idx ? 'bg-zinc-900/40' : 'bg-transparent'}`
                    : `border-zinc-200 ${activeFaq === idx ? 'bg-zinc-50' : 'bg-white'}`
                }`}
              >
                <button
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none group"
                >
                  <span className={`text-sm font-semibold pr-4 ${darkMode ? 'text-zinc-200' : 'text-zinc-800'}`}>
                    {faq.q}
                  </span>
                  <ChevronDown
                    size={16}
                    className={`shrink-0 transition-transform duration-300 ${
                      darkMode ? 'text-zinc-500' : 'text-zinc-400'
                    } ${activeFaq === idx ? 'rotate-180' : ''}`}
                  />
                </button>
                <AnimatePresence>
                  {activeFaq === idx && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                    >
                      <div className={`px-6 pb-5 border-t ${darkMode ? 'border-zinc-800/40' : 'border-zinc-100'}`}>
                        <p className={`text-sm leading-relaxed pt-4 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                          {faq.a}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* ══════════════════════════════════════════════════
          CTA
      ══════════════════════════════════════════════════ */}
      <section className="relative z-10 py-32 px-6">
        <WireCube
          size={72}
          darkMode={darkMode}
          spin={!prefersReducedMotion}
          duration={32}
          className="hidden lg:block absolute right-[16%] top-12 opacity-50"
        />
        <OrbitRings
          size={90}
          darkMode={darkMode}
          spin={!prefersReducedMotion}
          duration={38}
          className="hidden lg:block absolute left-[12%] bottom-16 opacity-50"
        />
        <div className="max-w-3xl mx-auto text-center gsap-reveal">
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Unlock your team's{' '}
            <span style={{ fontFamily: "'Playfair Display', serif", fontStyle: 'italic', fontWeight: 400 }}>
              velocity today
            </span>
          </h2>
          <p className={`text-base mt-6 max-w-lg mx-auto ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
            Experience the flow of real-time alignment. Get started with up to 15 users for free — no contract or credit card required.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 mt-10">
            <MagneticButton
              onClick={handleLaunch}
              className="group px-8 py-4 rounded-xl text-base font-semibold bg-gradient-to-r from-violet-500 to-indigo-500 text-white hover:opacity-90 transition-colors duration-300 shadow-xl shadow-violet-500/20"
            >
              {isAuthenticated ? 'Open Dashboard' : 'Create Free Workspace'}
              <ArrowRight size={16} className="inline ml-2 -mt-0.5 transition-transform group-hover:translate-x-0.5" />
            </MagneticButton>
          </div>
        </div>
      </section>


      {/* ══════════════════════════════════════════════════
          FOOTER
      ══════════════════════════════════════════════════ */}
      <footer className={`relative z-10 border-t py-16 px-6 ${
        darkMode ? 'border-zinc-800/60 bg-[#09090b]' : 'border-zinc-200 bg-[#fafaf8]'
      }`}>
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-10">
          <div className="space-y-4 col-span-2 md:col-span-1">
            <div className="flex items-center gap-2">
              <LogoMark size={28} />
              <span className="font-extrabold text-sm">GoalFlow</span>
            </div>
            <p className={`text-xs leading-relaxed max-w-xs ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
              Handcrafted interactive goal performance cascades. Built with zero-latency Socket.io WebSockets, Vite, and Groq Llama 3.1 AI.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className={`text-[11px] font-bold uppercase tracking-wider ${darkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>Features</h4>
            <ul className={`space-y-2 text-xs ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
              <li><a href="#workspaces" className="hover:text-violet-400 transition-colors">Workspaces</a></li>
              <li><a href="#ai-scorer" className="hover:text-violet-400 transition-colors">AI SMART Scoring</a></li>
              <li><a href="#analytics" className="hover:text-violet-400 transition-colors">3D Analytics</a></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className={`text-[11px] font-bold uppercase tracking-wider ${darkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>Platform</h4>
            <ul className={`space-y-2 text-xs ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
              <li>Mongoose Schemas</li>
              <li>Express API</li>
              <li><a href="#architecture" className="hover:text-violet-400 transition-colors">Architecture</a></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h4 className={`text-[11px] font-bold uppercase tracking-wider ${darkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>Get Started</h4>
            <ul className={`space-y-2 text-xs ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
              <li>
                <span className="hover:text-violet-400 cursor-pointer transition-colors" onClick={() => navigate('/login')}>
                  Launch Sandbox
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className={`max-w-6xl mx-auto border-t mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs ${
          darkMode ? 'border-zinc-800/40 text-zinc-600' : 'border-zinc-200 text-zinc-400'
        }`}>
          <span>&copy; {new Date().getFullYear()} GoalFlow Inc. Created for premium product launch metrics.</span>
          <span className="mt-2 sm:mt-0 font-medium">Platform Architect: Vinayak Patel</span>
        </div>
      </footer>

    </div>
  );
}
