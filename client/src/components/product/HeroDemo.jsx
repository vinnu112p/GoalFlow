import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Pause, Play, Check, ArrowUpRight } from 'lucide-react';
import { LogoMark } from '../ui/Logo';

/**
 * Rounded cinema-style interactive product reel for the GoalFlow hero.
 * Four crisp chapters crossfade smoothly inside a quiet architectural frame:
 *   01 Draft    — Goal sheet composer with live SMART criteria checks
 *   02 Review   — Manager approval queue with clear status tags
 *   03 Check in — Quarterly update with progress vs. elapsed pace
 *   04 Track    — Admin console snapshot with trend curve and audit trail
 */

const CHAPTERS = [
  { id: 'draft', label: 'Draft', context: 'Employee · Goal sheet', duration: 4200 },
  { id: 'review', label: 'Review', context: 'Manager · Approval queue', duration: 4200 },
  { id: 'checkin', label: 'Check in', context: 'Employee · Q3 update', duration: 4200 },
  { id: 'track', label: 'Track', context: 'Admin · Org console', duration: 4600 },
];

const EASE = [0.22, 1, 0.36, 1];

const frameMotion = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
  transition: { duration: 0.32, ease: EASE },
};

/* ─── Chapter 01: Draft ─────────────────────────────────── */

function DraftFrame() {
  const criteria = [
    { label: 'Specific', ok: true, note: 'Names the checkout API endpoint' },
    { label: 'Measurable', ok: true, note: 'p95 latency target set to 240 ms' },
    { label: 'Time-bound', ok: true, note: 'Due before Q3 close on Sep 30' },
  ];

  return (
    <motion.div className="grid md:grid-cols-[1.35fr_1fr] gap-4 h-full" {...frameMotion}>
      <div
        className="rounded-2xl p-5 sm:p-6 flex flex-col justify-between"
        style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
              Goal 02 of 06 · Weightage 25%
            </span>
            <span
              className="text-xs font-medium px-2 py-0.5 rounded-md"
              style={{ background: 'var(--color-surface-2)', color: 'var(--color-text-secondary)' }}
            >
              Draft
            </span>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Objective</p>
            <p
              className="text-base sm:text-lg font-medium leading-snug"
              style={{ color: 'var(--color-text-primary)' }}
            >
              Reduce checkout API p95 latency from 410 ms to 240 ms before the end of Q3
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2">
            {[
              { k: 'Metric', v: 'Latency' },
              { k: 'Baseline', v: '410 ms' },
              { k: 'Target', v: '240 ms' },
            ].map((item) => (
              <div
                key={item.k}
                className="rounded-xl p-3"
                style={{ background: 'var(--color-surface-2)' }}
              >
                <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{item.k}</p>
                <p
                  className="text-sm font-medium mt-1"
                  style={{ color: 'var(--color-text-primary)', fontVariantNumeric: 'tabular-nums' }}
                >
                  {item.v}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div
          className="mt-5 pt-4 flex items-center justify-between text-xs"
          style={{ borderTop: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}
        >
          <span>Owner: Ananya Rao</span>
          <span>Cycle weightage total: 100%</span>
        </div>
      </div>

      <div
        className="rounded-2xl p-5 sm:p-6 flex flex-col justify-between"
        style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
      >
        <div className="space-y-4">
          <div className="flex items-baseline justify-between">
            <span className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>
              SMART check
            </span>
            <span
              className="text-2xl font-medium"
              style={{ color: 'var(--color-primary)', fontVariantNumeric: 'tabular-nums' }}
            >
              92<span className="text-xs font-normal" style={{ color: 'var(--color-text-muted)' }}>/100</span>
            </span>
          </div>

          <div
            className="h-1.5 rounded-full overflow-hidden"
            style={{ background: 'var(--color-surface-2)' }}
          >
            <div
              className="h-full rounded-full"
              style={{ width: '92%', background: 'var(--color-primary)' }}
            />
          </div>

          <ul className="space-y-3 pt-1">
            {criteria.map((c) => (
              <li key={c.label} className="flex items-start gap-2.5">
                <span
                  className="w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5"
                  style={{ background: 'var(--color-success-light)', color: 'var(--color-success)' }}
                >
                  <Check size={12} strokeWidth={2} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-medium" style={{ color: 'var(--color-text-primary)' }}>{c.label}</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>{c.note}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs mt-4 pt-3" style={{ borderTop: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}>
          Ready to submit for manager review
        </p>
      </div>
    </motion.div>
  );
}

/* ─── Chapter 02: Review ────────────────────────────────── */

function ReviewFrame() {
  const queue = [
    {
      owner: 'Ananya Rao',
      goal: 'Reduce checkout API p95 latency to 240 ms',
      weight: '25%',
      status: 'Approved',
      tone: 'success',
    },
    {
      owner: 'Marcus Chen',
      goal: 'Raise onboarding completion from 64% to 78%',
      weight: '30%',
      status: 'Pending',
      tone: 'warning',
    },
    {
      owner: 'Elena Park',
      goal: 'Complete SOC 2 access-review automation',
      weight: '20%',
      status: 'Blocked',
      tone: 'danger',
    },
  ];

  const toneStyle = (tone) => ({
    background: `var(--color-${tone}-light)`,
    color: `var(--color-${tone})`,
  });

  return (
    <motion.div
      className="rounded-2xl p-5 sm:p-6 h-full flex flex-col justify-between"
      style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
      {...frameMotion}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4" style={{ borderBottom: '1px solid var(--color-border)' }}>
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>
              Approval queue
            </p>
            <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
              Engineering · Q3 2026 cycle
            </p>
          </div>
          <span
            className="text-xs font-medium px-2.5 py-1 rounded-md"
            style={{ background: 'var(--color-surface-2)', color: 'var(--color-text-secondary)', fontVariantNumeric: 'tabular-nums' }}
          >
            3 items · 1 pending
          </span>
        </div>

        <div>
          {queue.map((row, idx) => (
            <div
              key={row.owner}
              className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              style={idx > 0 ? { borderTop: '1px solid var(--color-border)' } : undefined}
            >
              <div className="min-w-0">
                <p className="text-sm font-medium truncate" style={{ color: 'var(--color-text-primary)' }}>
                  {row.goal}
                </p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)', fontVariantNumeric: 'tabular-nums' }}>
                  {row.owner} · Weightage {row.weight}
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-xs font-medium px-2 py-1 rounded-md" style={toneStyle(row.tone)}>
                  {row.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div
        className="pt-4 mt-2 flex items-center justify-between text-xs"
        style={{ borderTop: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}
      >
        <span>Decisions sync to employee sheets via Socket.io</span>
        <span className="hidden sm:inline">Audit trail recorded</span>
      </div>
    </motion.div>
  );
}

/* ─── Chapter 03: Check in ──────────────────────────────── */

function CheckInFrame() {
  const milestones = [
    { q: 'Q1', actual: 100, status: 'Closed' },
    { q: 'Q2', actual: 84, status: 'Closed' },
    { q: 'Q3', actual: 68, status: 'Open now', active: true },
    { q: 'Q4', actual: 0, status: 'Upcoming' },
  ];

  return (
    <motion.div className="grid md:grid-cols-[1.25fr_1fr] gap-4 h-full" {...frameMotion}>
      <div
        className="rounded-2xl p-5 sm:p-6 flex flex-col justify-between"
        style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>
              Quarterly progress
            </span>
            <span className="text-xs" style={{ color: 'var(--color-primary)' }}>
              Q3 window open
            </span>
          </div>

          <div className="space-y-3.5 pt-1">
            {milestones.map((m) => (
              <div key={m.q} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium" style={{ color: m.active ? 'var(--color-text-primary)' : 'var(--color-text-secondary)' }}>
                    {m.q} · {m.status}
                  </span>
                  <span style={{ color: 'var(--color-text-muted)', fontVariantNumeric: 'tabular-nums' }}>
                    {m.actual}%
                  </span>
                </div>
                <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--color-surface-2)' }}>
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${m.actual}%`,
                      background: m.active ? 'var(--color-primary)' : 'var(--color-text-muted)',
                      opacity: m.active ? 1 : 0.45,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs mt-5 pt-3" style={{ borderTop: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}>
          Elapsed cycle time: 62% · Projected finish: on track
        </p>
      </div>

      <div
        className="rounded-2xl p-5 sm:p-6 flex flex-col justify-between"
        style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
      >
        <div className="space-y-3">
          <p className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>
            Latest note
          </p>
          <div className="rounded-xl p-3.5 space-y-1.5" style={{ background: 'var(--color-surface-2)' }}>
            <p className="text-xs font-medium" style={{ color: 'var(--color-text-primary)' }}>
              Ananya Rao · 14:20
            </p>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
              Moved query caching to production. Checkout p95 dropped from 410 ms to 285 ms this week.
            </p>
          </div>
          <div className="rounded-xl p-3.5 space-y-1.5" style={{ border: '1px solid var(--color-border)' }}>
            <p className="text-xs font-medium" style={{ color: 'var(--color-text-primary)' }}>
              David Okafor · 14:24
            </p>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
              Good progress. Flag the connection pool change if staging latency stays above 250 ms.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* ─── Chapter 04: Track ─────────────────────────────────── */

function TrackFrame() {
  const stats = [
    { label: 'Active goals', value: '48', delta: '+6 vs Q2' },
    { label: 'On-track rate', value: '84%', delta: '+4 pts vs Q2' },
    { label: 'Audit events', value: '1,284', delta: 'This cycle' },
  ];

  const audit = [
    { event: 'GOAL_APPROVED', actor: 'David Okafor', time: '2m ago' },
    { event: 'CHECKIN_LOGGED', actor: 'Ananya Rao', time: '14m ago' },
  ];

  return (
    <motion.div className="flex flex-col gap-4 h-full" {...frameMotion}>
      <div className="grid grid-cols-3 gap-3">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl p-4"
            style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
          >
            <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{s.label}</p>
            <p
              className="text-xl sm:text-2xl font-medium mt-1.5"
              style={{ color: 'var(--color-text-primary)', fontVariantNumeric: 'tabular-nums' }}
            >
              {s.value}
            </p>
            <p className="text-xs mt-1" style={{ color: 'var(--color-text-secondary)' }}>{s.delta}</p>
          </div>
        ))}
      </div>

      <div
        className="flex-1 rounded-2xl p-5 flex flex-col justify-between min-h-[168px]"
        style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)' }}
      >
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-xs font-medium" style={{ color: 'var(--color-text-primary)' }}>
            Organization progress (sample Q3 data)
          </span>
          <span
            className="inline-flex items-center gap-1 text-xs font-medium"
            style={{ color: 'var(--color-success)' }}
          >
            <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
            Ahead of pace
          </span>
        </div>

        <svg className="w-full h-24" viewBox="0 0 420 96" preserveAspectRatio="none" aria-hidden="true">
          <line x1="0" y1="24" x2="420" y2="24" style={{ stroke: 'var(--color-border)' }} strokeDasharray="3 4" />
          <line x1="0" y1="56" x2="420" y2="56" style={{ stroke: 'var(--color-border)' }} strokeDasharray="3 4" />
          <path
            d="M0 84 L70 72 L140 60 L210 50 L280 38 L350 26 L420 14"
            fill="none"
            style={{ stroke: 'var(--color-text-muted)' }}
            strokeOpacity="0.4"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <path
            d="M0 80 C48 76 74 62 124 64 C172 66 196 42 246 40 C300 38 340 22 420 10"
            fill="none"
            style={{ stroke: 'var(--color-primary)' }}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>

        <div
          className="pt-3 mt-3 grid sm:grid-cols-2 gap-2 text-xs"
          style={{ borderTop: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}
        >
          {audit.map((a) => (
            <div key={a.event} className="flex items-center justify-between gap-2">
              <span className="font-mono" style={{ color: 'var(--color-text-secondary)' }}>{a.event}</span>
              <span>{a.actor} · {a.time}</span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

/* ─── Main showcase component ──────────────────────────── */

export default function HeroDemo() {
  const prefersReducedMotion = useReducedMotion();
  const [chapter, setChapter] = useState(prefersReducedMotion ? 3 : 0);
  const [paused, setPaused] = useState(Boolean(prefersReducedMotion));
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (paused || prefersReducedMotion) return undefined;
    const t = setTimeout(() => {
      setChapter((c) => (c + 1) % CHAPTERS.length);
    }, CHAPTERS[chapter].duration);
    return () => clearTimeout(t);
  }, [chapter, paused, cycle, prefersReducedMotion]);

  const active = CHAPTERS[chapter];

  const selectChapter = (idx) => {
    setChapter(idx);
    setCycle((n) => n + 1);
  };

  return (
    <div
      className="rounded-[28px] p-2.5 sm:p-3.5 transition-colors duration-200"
      style={{
        background: 'var(--color-surface-2)',
        border: '1px solid var(--color-border-strong)',
        boxShadow: 'var(--shadow-lg)',
      }}
    >
      <div
        className="rounded-[20px] p-4 sm:p-6"
        style={{
          background: 'var(--color-bg)',
          border: '1px solid var(--color-border)',
        }}
      >
        {/* Minimal player header — no fake traffic lights */}
        <div className="flex items-center justify-between gap-4 pb-4 mb-4" style={{ borderBottom: '1px solid var(--color-border)' }}>
          <div className="flex items-center gap-2.5 min-w-0">
            <LogoMark size={20} />
            <span className="text-xs font-medium truncate" style={{ color: 'var(--color-text-primary)' }}>
              {active.context}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span
              className="text-xs hidden sm:inline"
              style={{ color: 'var(--color-text-muted)', fontVariantNumeric: 'tabular-nums' }}
            >
              0{chapter + 1} / 0{CHAPTERS.length}
            </span>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Play walkthrough' : 'Pause walkthrough'}
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-150"
              style={{
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border-strong)',
                color: 'var(--color-text-primary)',
              }}
            >
              {paused ? <Play size={13} strokeWidth={1.75} aria-hidden="true" /> : <Pause size={13} strokeWidth={1.75} aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Showcase stage */}
        <div className="min-h-[340px] sm:min-h-[304px] relative">
          <AnimatePresence mode="wait">
            {chapter === 0 && <DraftFrame key="draft" />}
            {chapter === 1 && <ReviewFrame key="review" />}
            {chapter === 2 && <CheckInFrame key="checkin" />}
            {chapter === 3 && <TrackFrame key="track" />}
          </AnimatePresence>
        </div>

        {/* Chapter scrubber */}
        <div
          role="tablist"
          aria-label="Product walkthrough chapters"
          className="grid grid-cols-4 gap-2 sm:gap-3 pt-5 mt-5"
          style={{ borderTop: '1px solid var(--color-border)' }}
        >
          {CHAPTERS.map((c, idx) => {
            const isActive = idx === chapter;
            return (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => selectChapter(idx)}
                className="text-left group focus:outline-none py-1"
              >
                <span
                  className="block text-xs font-medium transition-colors duration-150"
                  style={{
                    color: isActive ? 'var(--color-text-primary)' : 'var(--color-text-muted)',
                  }}
                >
                  <span className="hidden sm:inline mr-1.5" style={{ fontVariantNumeric: 'tabular-nums' }}>
                    0{idx + 1}
                  </span>
                  {c.label}
                </span>
                <div
                  className="mt-2 h-[2px] rounded-full overflow-hidden"
                  style={{ background: 'var(--color-border-strong)' }}
                >
                  {isActive ? (
                    <motion.div
                      key={`${chapter}-${cycle}-${paused}`}
                      className="h-full origin-left"
                      style={{ background: 'var(--color-primary)' }}
                      initial={{ scaleX: paused || prefersReducedMotion ? 1 : 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{
                        duration: paused || prefersReducedMotion ? 0 : c.duration / 1000,
                        ease: 'linear',
                      }}
                    />
                  ) : (
                    <div
                      className="h-full"
                      style={{
                        background: idx < chapter ? 'var(--color-text-secondary)' : 'transparent',
                        opacity: idx < chapter ? 0.35 : 0,
                      }}
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
