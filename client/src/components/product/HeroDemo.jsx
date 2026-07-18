import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  MousePointer2, Send, Check, CheckCircle2, Sparkles, TrendingUp, Zap, ShieldCheck
} from 'lucide-react';

/**
 * Auto-playing "product tour" animation for the hero section.
 * Cycles through the real GoalFlow workflow like a scripted demo video:
 *   01 Create  → employee types a raw goal
 *   02 Enhance → AI rewrites it into a SMART goal, score jumps to 94
 *   03 Submit  → cursor clicks Submit, sheet goes to the manager
 *   04 Approve → manager approval queue, live approve click
 *   05 Track   → admin console: KPIs, chart draw, audit notification
 * Falls back to a static final scene when the user prefers reduced motion.
 */

const SCENES = [
  { id: 'create', step: 'Create', caption: 'Employee drafts a goal', duration: 3200 },
  { id: 'enhance', step: 'AI Boost', caption: 'AI auto-enhances the goal', duration: 3600 },
  { id: 'submit', step: 'Submit', caption: 'Submitted for approval', duration: 2800 },
  { id: 'approve', step: 'Approve', caption: 'Manager approves — live', duration: 3200 },
  { id: 'track', step: 'Track', caption: 'Admin tracks & audits', duration: 4000 },
];

const RAW_GOAL = 'I want to make our API faster.';
const ENHANCED_GOAL = 'Increase API throughput by 40% before the end of Q3.';

/* Shared scene transition — a quick camera-zoom cut between shots */
const sceneMotion = {
  initial: { opacity: 0, scale: 1.05 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.97 },
  transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
};

/* ─── Small building blocks ─────────────────────────────── */

function DemoCursor({ darkMode, from, to, delay, clickAt }) {
  return (
    <motion.div
      className="absolute z-30 pointer-events-none"
      initial={{ left: from.x, top: from.y, opacity: 0 }}
      animate={{ left: to.x, top: to.y, opacity: 1 }}
      transition={{
        left: { delay, duration: 0.7, ease: 'easeInOut' },
        top: { delay, duration: 0.7, ease: 'easeInOut' },
        opacity: { delay: delay * 0.5, duration: 0.25 },
      }}
    >
      <motion.span
        className="absolute -left-2 -top-2 w-8 h-8 rounded-full border-2 border-violet-400"
        initial={{ opacity: 0, scale: 0.4 }}
        animate={{ opacity: [0, 0.9, 0], scale: [0.4, 1.5, 1.8] }}
        transition={{ delay: clickAt, duration: 0.45, times: [0, 0.35, 1] }}
      />
      <MousePointer2
        size={18}
        className={`drop-shadow-lg ${darkMode ? 'text-zinc-100 fill-zinc-100' : 'text-zinc-800 fill-zinc-100'}`}
      />
    </motion.div>
  );
}

function DemoToast({ darkMode, delay, icon: Icon, iconClass, title, body }) {
  return (
    <motion.div
      className={`absolute bottom-3 right-3 z-20 flex items-start gap-2.5 p-3 rounded-xl border shadow-xl max-w-[230px] ${
        darkMode
          ? 'bg-[#16161a]/95 border-zinc-700/60 shadow-black/40'
          : 'bg-white border-zinc-200 shadow-zinc-200/60'
      }`}
      initial={{ opacity: 0, y: 16, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, type: 'spring', stiffness: 300, damping: 22 }}
    >
      <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${iconClass}`}>
        <Icon size={12} />
      </div>
      <div>
        <p className={`text-[10px] font-bold leading-tight ${darkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>{title}</p>
        <p className={`text-[9px] mt-0.5 leading-snug ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>{body}</p>
      </div>
    </motion.div>
  );
}

function Pill({ darkMode, children }) {
  return (
    <span className={`text-[9px] font-bold px-2 py-1 rounded-md border ${
      darkMode ? 'bg-zinc-800/60 border-zinc-700/50 text-zinc-300' : 'bg-zinc-100 border-zinc-200 text-zinc-600'
    }`}>
      {children}
    </span>
  );
}

function Caret({ darkMode }) {
  return (
    <motion.span
      className={`inline-block w-[2px] h-3 ml-0.5 align-middle ${darkMode ? 'bg-violet-400' : 'bg-violet-500'}`}
      animate={{ opacity: [1, 0] }}
      transition={{ duration: 0.5, repeat: Infinity, repeatType: 'reverse' }}
    />
  );
}

function GoalFormShell({ darkMode, badge, children }) {
  return (
    <div className={`h-full rounded-xl border p-4 flex flex-col ${
      darkMode ? 'bg-black/25 border-zinc-800/50' : 'bg-white border-zinc-200/80'
    }`}>
      <div className="flex items-center justify-between">
        <span className={`text-[11px] font-bold ${darkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>New Goal · Q3 Cycle</span>
        <span className="text-[9px] font-bold bg-violet-500/10 text-violet-400 px-2 py-0.5 rounded">{badge}</span>
      </div>
      {children}
    </div>
  );
}

/* ─── Scene 01 — Create ─────────────────────────────────── */

function CreateScene({ darkMode, typed, reduced }) {
  return (
    <motion.div className="absolute inset-0 p-4" {...sceneMotion}>
      <GoalFormShell darkMode={darkMode} badge="Goal Sheet 1 of 8">
        <div className="mt-3">
          <span className={`text-[9px] font-bold uppercase tracking-wider ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
            Goal Objective
          </span>
          <div className={`mt-1.5 rounded-lg border px-3 py-2.5 min-h-[48px] ${
            darkMode ? 'bg-zinc-900/70 border-zinc-700/60' : 'bg-zinc-50 border-zinc-300/70'
          }`}>
            <span className={`text-[11px] font-medium leading-snug ${darkMode ? 'text-zinc-100' : 'text-zinc-800'}`}>
              {typed}
              {!reduced && <Caret darkMode={darkMode} />}
            </span>
          </div>
        </div>

        <div className="flex gap-2 mt-3">
          <Pill darkMode={darkMode}>Weightage · 30%</Pill>
          <Pill darkMode={darkMode}>UoM · req/s</Pill>
        </div>

        <div className="mt-auto pt-3">
          <div className="flex items-center justify-between mb-1.5">
            <span className={`text-[9px] font-bold uppercase tracking-wider flex items-center gap-1 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
              <Sparkles size={10} className="text-violet-400" /> Live SMART Score
            </span>
            <motion.span
              className="text-[9px] font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-400"
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: reduced ? 0 : 1.1, duration: 0.3 }}
            >
              34 · Too vague
            </motion.span>
          </div>
          <div className={`w-full h-1.5 rounded-full overflow-hidden ${darkMode ? 'bg-zinc-800' : 'bg-zinc-200'}`}>
            <motion.div
              className="h-full rounded-full bg-amber-400"
              initial={reduced ? false : { width: '0%' }}
              animate={{ width: '34%' }}
              transition={{ delay: reduced ? 0 : 1.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
          <motion.p
            className={`text-[9px] mt-2 ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: reduced ? 0 : 1.7, duration: 0.35 }}
          >
            Tip: add a metric and a deadline — or let AI do it for you
          </motion.p>
        </div>
      </GoalFormShell>
    </motion.div>
  );
}

/* ─── Scene 02 — AI Enhance ─────────────────────────────── */

function EnhanceScene({ darkMode, typedAI, reduced }) {
  const enhancing = typedAI.length > 0;
  return (
    <motion.div className="absolute inset-0 p-4" {...sceneMotion}>
      <GoalFormShell darkMode={darkMode} badge="AI Assist">
        <div className="mt-3">
          <span className={`text-[9px] font-bold uppercase tracking-wider ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
            Goal Objective
          </span>
          <motion.div
            className={`mt-1.5 rounded-lg border px-3 py-2.5 min-h-[48px] ${
              darkMode ? 'bg-zinc-900/70 border-violet-500/40' : 'bg-zinc-50 border-violet-400/50'
            }`}
            animate={reduced ? {} : { boxShadow: ['0 0 0px rgba(139,92,246,0)', '0 0 18px rgba(139,92,246,0.25)', '0 0 0px rgba(139,92,246,0)'] }}
            transition={{ delay: 1.0, duration: 1.6 }}
          >
            <span className={`text-[11px] font-medium leading-snug ${
              enhancing || reduced
                ? (darkMode ? 'text-zinc-100' : 'text-zinc-800')
                : (darkMode ? 'text-zinc-500' : 'text-zinc-400')
            }`}>
              {reduced ? ENHANCED_GOAL : (enhancing ? typedAI : RAW_GOAL)}
              {!reduced && enhancing && <Caret darkMode={darkMode} />}
            </span>
          </motion.div>
        </div>

        {/* Enhance button */}
        <div className="flex justify-end mt-3">
          <motion.span
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[10px] font-bold text-white bg-gradient-to-r from-violet-500 to-indigo-500 shadow-lg shadow-violet-500/25"
            animate={reduced ? {} : { scale: [1, 0.92, 1] }}
            transition={{ delay: 1.0, duration: 0.28, times: [0, 0.5, 1] }}
          >
            <Sparkles size={11} /> Enhance with AI
          </motion.span>
        </div>

        <div className="mt-auto pt-3">
          <div className="flex items-center justify-between mb-1.5">
            <span className={`text-[9px] font-bold uppercase tracking-wider flex items-center gap-1 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
              <Sparkles size={10} className="text-violet-400" /> Live SMART Score
            </span>
            <div className="relative h-[18px] w-[104px]">
              <motion.span
                className="absolute right-0 text-[9px] font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 whitespace-nowrap"
                initial={reduced ? false : { opacity: 1 }}
                animate={{ opacity: 0 }}
                transition={{ delay: reduced ? 0 : 2.15, duration: 0.25 }}
              >
                34 · Too vague
              </motion.span>
              <motion.span
                className="absolute right-0 text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 whitespace-nowrap"
                initial={reduced ? false : { opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reduced ? 0 : 2.2, duration: 0.3 }}
              >
                94 · Excellent
              </motion.span>
            </div>
          </div>
          <div className={`w-full h-1.5 rounded-full overflow-hidden ${darkMode ? 'bg-zinc-800' : 'bg-zinc-200'}`}>
            <motion.div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-400"
              initial={reduced ? false : { width: '34%' }}
              animate={{ width: '94%' }}
              transition={{ delay: reduced ? 0 : 2.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
          <motion.p
            className={`text-[9px] mt-2 ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: reduced ? 0 : 2.6, duration: 0.35 }}
          >
            <Check size={10} className="inline -mt-px mr-1 text-emerald-400" />
            Specific, measurable and time-bound — ready to submit
          </motion.p>
        </div>
      </GoalFormShell>

      {!reduced && (
        <DemoCursor
          darkMode={darkMode}
          from={{ x: '30%', y: '26%' }}
          to={{ x: '74%', y: '43%' }}
          delay={0.25}
          clickAt={1.0}
        />
      )}
    </motion.div>
  );
}

/* ─── Scene 03 — Submit ─────────────────────────────────── */

function SubmitScene({ darkMode }) {
  return (
    <motion.div className="absolute inset-0 p-4" {...sceneMotion}>
      <div className={`h-full rounded-xl border p-4 flex flex-col ${
        darkMode ? 'bg-black/25 border-zinc-800/50' : 'bg-white border-zinc-200/80'
      }`}>
        <div className="flex items-center justify-between">
          <span className={`text-[11px] font-bold ${darkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>My Goal Sheet · Q3</span>
          <div className="relative h-[18px] w-[80px]">
            <motion.span
              className={`absolute right-0 text-[9px] font-bold px-2 py-0.5 rounded whitespace-nowrap ${
                darkMode ? 'bg-zinc-800 text-zinc-400' : 'bg-zinc-100 text-zinc-500'
              }`}
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              transition={{ delay: 1.2, duration: 0.25 }}
            >
              Draft
            </motion.span>
            <motion.span
              className="absolute right-0 text-[9px] font-bold px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 whitespace-nowrap"
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.25, duration: 0.3 }}
            >
              Submitted
            </motion.span>
          </div>
        </div>

        {/* Goal card */}
        <div className={`mt-3 rounded-lg border p-3 ${
          darkMode ? 'bg-zinc-900/50 border-zinc-800/60' : 'bg-zinc-50 border-zinc-200'
        }`}>
          <p className={`text-[11px] font-semibold leading-snug ${darkMode ? 'text-zinc-100' : 'text-zinc-800'}`}>
            {ENHANCED_GOAL}
          </p>
          <div className="flex items-center gap-2 mt-2.5">
            <Pill darkMode={darkMode}>Weightage · 30%</Pill>
            <Pill darkMode={darkMode}>SMART · 94</Pill>
          </div>
          <div className="flex items-center gap-3 mt-3">
            <div className={`flex-1 h-1.5 rounded-full overflow-hidden ${darkMode ? 'bg-zinc-800' : 'bg-zinc-200'}`}>
              <div className="h-full w-[2%] rounded-full bg-gradient-to-r from-violet-500 to-indigo-400" />
            </div>
            <span className={`text-[9px] font-bold ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>0%</span>
          </div>
        </div>

        {/* Submit button */}
        <div className="mt-auto flex justify-end">
          <motion.span
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[10px] font-bold text-white bg-gradient-to-r from-violet-500 to-indigo-500 shadow-lg shadow-violet-500/25"
            animate={{ scale: [1, 0.92, 1] }}
            transition={{ delay: 1.0, duration: 0.28, times: [0, 0.5, 1] }}
          >
            <Send size={11} /> Submit for Approval
          </motion.span>
        </div>
      </div>

      <DemoCursor
        darkMode={darkMode}
        from={{ x: '38%', y: '30%' }}
        to={{ x: '74%', y: '76%' }}
        delay={0.25}
        clickAt={1.0}
      />
      <DemoToast
        darkMode={darkMode}
        delay={1.5}
        icon={Send}
        iconClass="bg-violet-500/15 text-violet-400"
        title="Goal sheet submitted"
        body="Sent to Sarah (Manager) · just now"
      />
    </motion.div>
  );
}

/* ─── Scene 04 — Approve ────────────────────────────────── */

const QUEUE_ROWS = [
  { name: 'Alex R.', goal: 'Refactor auth middleware pipeline', ours: false },
  { name: 'Priya N.', goal: 'Increase API throughput by 40%', ours: true },
  { name: 'Wei L.', goal: 'Ship the mobile dashboard beta', ours: false },
];

function ApproveScene({ darkMode }) {
  return (
    <motion.div className="absolute inset-0 p-4" {...sceneMotion}>
      <div className={`h-full rounded-xl border p-4 flex flex-col ${
        darkMode ? 'bg-black/25 border-zinc-800/50' : 'bg-white border-zinc-200/80'
      }`}>
        <div className="flex items-center justify-between">
          <span className={`text-[11px] font-bold ${darkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>Approval Queue</span>
          <span className="text-[9px] font-bold bg-cyan-500/10 text-cyan-400 px-2 py-0.5 rounded">Manager View · 3 Pending</span>
        </div>

        <div className="mt-3 space-y-2">
          {QUEUE_ROWS.map((row) => (
            <div
              key={row.name}
              className={`relative rounded-lg border px-3 py-2.5 flex items-center justify-between gap-3 overflow-hidden ${
                row.ours
                  ? (darkMode ? 'border-violet-500/40 bg-violet-500/5' : 'border-violet-400/50 bg-violet-50/60')
                  : (darkMode ? 'border-zinc-800/60 bg-zinc-900/40' : 'border-zinc-200 bg-zinc-50')
              }`}
            >
              {row.ours && (
                <motion.div
                  className="absolute inset-0 bg-emerald-500/10"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1.3, duration: 0.35 }}
                />
              )}
              <div className="relative min-w-0">
                <p className={`text-[10px] font-bold truncate ${darkMode ? 'text-zinc-100' : 'text-zinc-800'}`}>{row.goal}</p>
                <p className={`text-[9px] mt-0.5 ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>{row.name} · Employee</p>
              </div>
              <div className="relative flex items-center gap-2 shrink-0">
                {row.ours ? (
                  <>
                    <div className="relative h-[18px] w-[74px]">
                      <motion.span
                        className="absolute right-0 text-[9px] font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 whitespace-nowrap"
                        initial={{ opacity: 1 }}
                        animate={{ opacity: 0 }}
                        transition={{ delay: 1.3, duration: 0.2 }}
                      >
                        Pending
                      </motion.span>
                      <motion.span
                        className="absolute right-0 text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 whitespace-nowrap inline-flex items-center gap-0.5"
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 1.35, duration: 0.3 }}
                      >
                        <CheckCircle2 size={9} /> Approved
                      </motion.span>
                    </div>
                    <span className="text-[9px] font-bold px-2.5 py-1 rounded-md bg-emerald-500 text-white shadow-md shadow-emerald-500/30">
                      Approve
                    </span>
                  </>
                ) : (
                  <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-amber-500/10 text-amber-400">Pending</span>
                )}
              </div>
            </div>
          ))}
        </div>

        <p className={`mt-auto text-[9px] ${darkMode ? 'text-zinc-600' : 'text-zinc-400'}`}>
          One-click triage · comments optional · syncs over WebSocket
        </p>
      </div>

      <DemoCursor
        darkMode={darkMode}
        from={{ x: '42%', y: '16%' }}
        to={{ x: '86%', y: '44%' }}
        delay={0.3}
        clickAt={1.1}
      />
      <DemoToast
        darkMode={darkMode}
        delay={1.7}
        icon={Zap}
        iconClass="bg-emerald-500/15 text-emerald-400"
        title="Approved in real-time"
        body="Synced to Priya's dashboard in 87ms"
      />
    </motion.div>
  );
}

/* ─── Scene 05 — Track (Admin) ──────────────────────────── */

function TrackScene({ darkMode, reduced }) {
  const kpis = [
    { label: 'OKR Alignment', value: '98.4%', color: 'text-emerald-400' },
    { label: 'Goals Approved', value: '24', color: 'text-violet-400' },
    { label: 'Audit Events', value: '1,284', color: 'text-cyan-400' },
  ];
  return (
    <motion.div className="absolute inset-0 p-4" {...(reduced ? {} : sceneMotion)}>
      <div className="h-full flex flex-col gap-2.5">
        {/* KPI row */}
        <div className="grid grid-cols-3 gap-2">
          {kpis.map((kpi, i) => (
            <motion.div
              key={kpi.label}
              className={`p-2.5 rounded-lg border ${
                darkMode ? 'bg-zinc-900/50 border-zinc-800/50' : 'bg-white border-zinc-200/80'
              }`}
              initial={reduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduced ? 0 : 0.15 + i * 0.1, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className={`text-[8px] font-bold block uppercase tracking-wider ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
                {kpi.label}
              </span>
              <span className={`text-xs font-bold block mt-0.5 ${kpi.color}`}>{kpi.value}</span>
            </motion.div>
          ))}
        </div>

        {/* Chart */}
        <div className={`flex-1 rounded-lg border p-3 relative min-h-0 ${
          darkMode ? 'bg-black/25 border-zinc-800/50' : 'bg-white border-zinc-200/80'
        }`}>
          <div className="flex justify-between items-center">
            <span className={`text-[10px] font-bold ${darkMode ? 'text-zinc-300' : 'text-zinc-600'}`}>
              Admin Console · Alignment Trajectory
            </span>
            <span className="text-[9px] font-bold bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded inline-flex items-center gap-1">
              <span className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" /> Live
            </span>
          </div>
          <div className="absolute inset-x-3 bottom-2 top-9">
            <svg className="w-full h-full" viewBox="0 0 300 80" preserveAspectRatio="none">
              <defs>
                <linearGradient id="demo-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={darkMode ? '#8b5cf6' : '#7c3aed'} stopOpacity="0.3" />
                  <stop offset="100%" stopColor={darkMode ? '#8b5cf6' : '#7c3aed'} stopOpacity="0" />
                </linearGradient>
              </defs>
              <motion.path
                d="M0,65 C30,55 60,45 90,40 C120,35 150,50 180,30 C210,10 240,15 270,8 L300,5 L300,80 L0,80 Z"
                fill="url(#demo-grad)"
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: reduced ? 0 : 1.2, duration: 0.5 }}
              />
              <motion.path
                d="M0,65 C30,55 60,45 90,40 C120,35 150,50 180,30 C210,10 240,15 270,8 L300,5"
                fill="none"
                stroke={darkMode ? '#8b5cf6' : '#7c3aed'}
                strokeWidth="2.5"
                strokeLinecap="round"
                initial={reduced ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ delay: reduced ? 0 : 0.35, duration: 1.0, ease: 'easeInOut' }}
              />
            </svg>
          </div>

          {/* Audit notification pop */}
          <motion.div
            className={`absolute top-8 right-3 z-10 flex items-start gap-2 p-2.5 rounded-lg border shadow-lg max-w-[190px] ${
              darkMode ? 'bg-[#16161a]/95 border-emerald-500/25' : 'bg-white border-emerald-300/60'
            }`}
            initial={reduced ? false : { opacity: 0, y: -10, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: reduced ? 0 : 1.4, type: 'spring', stiffness: 300, damping: 20 }}
          >
            <div className="w-5 h-5 rounded-full bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0">
              <ShieldCheck size={10} />
            </div>
            <div>
              <p className={`text-[9px] font-bold leading-tight ${darkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>
                Audit log updated
              </p>
              <p className={`text-[8px] mt-0.5 ${darkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                GOAL_APPROVED · Priya N. · Q3
              </p>
            </div>
          </motion.div>

          <motion.p
            className={`absolute bottom-2 left-3 text-[9px] font-medium inline-flex items-center gap-1 ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: reduced ? 0 : 1.8, duration: 0.4 }}
          >
            <TrendingUp size={9} className="text-emerald-400" /> +2.5% alignment this week
          </motion.p>
        </div>
      </div>
    </motion.div>
  );
}

/* ─── Main component ────────────────────────────────────── */

export default function HeroDemo({ darkMode }) {
  const prefersReducedMotion = useReducedMotion();
  const [scene, setScene] = useState(prefersReducedMotion ? 4 : 0);
  const [cycle, setCycle] = useState(0);
  const [typed, setTyped] = useState(prefersReducedMotion ? RAW_GOAL : '');
  const [typedAI, setTypedAI] = useState('');

  /* Auto-advance scenes */
  useEffect(() => {
    if (prefersReducedMotion) return undefined;
    const t = setTimeout(() => setScene((s) => (s + 1) % SCENES.length), SCENES[scene].duration);
    return () => clearTimeout(t);
  }, [scene, cycle, prefersReducedMotion]);

  /* Typewriter — raw goal in the Create scene */
  useEffect(() => {
    if (prefersReducedMotion || scene !== 0) return undefined;
    setTyped('');
    let i = 0;
    const iv = setInterval(() => {
      i += 1;
      setTyped(RAW_GOAL.slice(0, i));
      if (i >= RAW_GOAL.length) clearInterval(iv);
    }, 26);
    return () => clearInterval(iv);
  }, [scene, cycle, prefersReducedMotion]);

  /* Typewriter — AI rewrite in the Enhance scene (starts after the click) */
  useEffect(() => {
    if (prefersReducedMotion || scene !== 1) return undefined;
    setTypedAI('');
    let iv;
    const start = setTimeout(() => {
      let i = 0;
      iv = setInterval(() => {
        i += 1;
        setTypedAI(ENHANCED_GOAL.slice(0, i));
        if (i >= ENHANCED_GOAL.length) clearInterval(iv);
      }, 15);
    }, 1150);
    return () => { clearTimeout(start); if (iv) clearInterval(iv); };
  }, [scene, cycle, prefersReducedMotion]);

  const jumpTo = (i) => {
    setScene(i);
    setCycle((c) => c + 1); // restart timers even when re-selecting the active scene
  };

  const active = SCENES[scene];

  return (
    <div>
      {/* Window chrome */}
      <div className="flex items-center justify-between px-1 pb-2.5">
        <div className="flex items-center gap-2.5">
          <div className="flex gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-400/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
          </div>
          <span className={`text-[10px] font-bold tracking-wide ${darkMode ? 'text-zinc-500' : 'text-zinc-400'}`}>
            GoalFlow · Live Product Tour
          </span>
        </div>
        <AnimatePresence mode="wait">
          <motion.span
            key={active.id}
            className={`text-[9px] font-bold px-2 py-1 rounded-md ${
              darkMode ? 'bg-zinc-800/70 text-zinc-300' : 'bg-zinc-100 text-zinc-600'
            }`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
          >
            {`0${scene + 1} · ${active.caption}`}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* Stage */}
      <div className={`relative h-[320px] xl:h-[350px] overflow-hidden rounded-xl border ${
        darkMode ? 'bg-zinc-950/60 border-zinc-800/50' : 'bg-zinc-50/80 border-zinc-200/70'
      }`}>
        <AnimatePresence initial={false}>
          {scene === 0 && <CreateScene key="create" darkMode={darkMode} typed={typed} reduced={prefersReducedMotion} />}
          {scene === 1 && <EnhanceScene key="enhance" darkMode={darkMode} typedAI={typedAI} reduced={prefersReducedMotion} />}
          {scene === 2 && <SubmitScene key="submit" darkMode={darkMode} />}
          {scene === 3 && <ApproveScene key="approve" darkMode={darkMode} />}
          {scene === 4 && <TrackScene key="track" darkMode={darkMode} reduced={prefersReducedMotion} />}
        </AnimatePresence>
      </div>

      {/* Step scrubber */}
      <div className="grid grid-cols-5 gap-2 px-1 pt-2.5">
        {SCENES.map((s, i) => (
          <button
            key={s.id}
            onClick={() => jumpTo(i)}
            aria-label={`Play scene: ${s.caption}`}
            className="group text-left focus:outline-none"
          >
            <span className={`text-[9px] font-bold uppercase tracking-wider transition-colors duration-300 ${
              i === scene
                ? (darkMode ? 'text-zinc-100' : 'text-zinc-900')
                : (darkMode ? 'text-zinc-600 group-hover:text-zinc-400' : 'text-zinc-400 group-hover:text-zinc-600')
            }`}>
              {s.step}
            </span>
            <div className={`mt-1 h-[3px] rounded-full overflow-hidden ${darkMode ? 'bg-zinc-800' : 'bg-zinc-200'}`}>
              {i === scene ? (
                <motion.div
                  key={`${scene}-${cycle}`}
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-400"
                  initial={{ width: prefersReducedMotion ? '100%' : '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: prefersReducedMotion ? 0 : SCENES[i].duration / 1000, ease: 'linear' }}
                />
              ) : (
                <div className={`h-full rounded-full transition-all duration-300 ${
                  i < scene ? 'w-full bg-violet-500/30' : 'w-0'
                }`} />
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
