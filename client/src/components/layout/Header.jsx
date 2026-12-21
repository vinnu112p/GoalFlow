import { useState, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { Bell, Moon, Sun, Search, ChevronRight, Upload, User, Mail, Shield, Building, ArrowRight } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import useUIStore from '../../store/uiStore';
import useGoalStore from '../../store/goalStore';
import { getActiveWindow, getWindowLabel } from '../../utils/checkInWindow';
import { NotificationCenter } from './NotificationCenter';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { authService } from '../../services/auth.service';
import toast from 'react-hot-toast';

const BREADCRUMBS = {
  '/employee/dashboard':        ['Dashboard'],
  '/employee/goals':            ['My Goals'],
  '/employee/goals/create':     ['My Goals', 'Create Goal'],
  '/employee/quarterly-update': ['Quarterly Update'],
  '/manager/dashboard':         ['Dashboard'],
  '/manager/approvals':         ['Approval Queue'],
  '/manager/team-goals':        ['Team Goals'],
  '/manager/checkins':          ['Check-ins'],
  '/admin/dashboard':           ['Dashboard'],
  '/admin/cycles':              ['Cycle Config'],
  '/admin/users':               ['Org Management'],
  '/admin/shared-goals':        ['Shared Goals'],
  '/admin/unlock':              ['Goal Unlocker'],
  '/admin/reports':             ['Reports'],
  '/admin/audit':               ['Audit Logs'],
};

const WINDOW_COLORS = {
  goal_setting: { bg: 'var(--color-primary-light)', dot: 'var(--color-primary)', text: 'var(--color-primary)' },
  Q1: { bg: 'var(--color-success-light)', dot: 'var(--color-success)', text: 'var(--color-success)' },
  Q2: { bg: 'var(--color-info-light)',    dot: 'var(--color-info)',    text: 'var(--color-info)' },
  Q3: { bg: 'var(--color-primary-light)', dot: 'var(--color-primary)', text: 'var(--color-primary)' },
  Q4: { bg: 'var(--color-warning-light)', dot: 'var(--color-warning)', text: 'var(--color-warning)' },
};

const PRESET_AVATARS = [
  // 1. Purple Curly, Yellow shirt, Red bowtie
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%23eab308'/><path d='M47 55 h6 v12 h-6 Z' fill='%23fed7aa'/><circle cx='52' cy='43' r='15' fill='%23fed7aa'/><path d='M44 62 L50 66 L56 62 L50 58 Z' fill='%23ef4444'/><circle cx='48' cy='43' r='2' fill='%23000'/><circle cx='58' cy='43' r='2' fill='%23000'/><path d='M50 48 Q53 50, 52 52' stroke='%23ea580c' stroke-width='2' fill='none'/><path d='M48 50 Q52 54, 55 50' stroke='%23ea580c' stroke-width='1.5' fill='none'/><path d='M35 34 C33 22, 60 18, 65 32 C72 26, 68 45, 60 40' fill='%236366f1'/></svg>",
  // 2. White Bob, Purple shirt
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><path d='M32 30 C25 35, 26 55, 35 52 Z' fill='%23f9fafb'/><path d='M68 30 C75 35, 74 55, 65 52 Z' fill='%23f9fafb'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%236366f1'/><path d='M47 55 h6 v12 h-6 Z' fill='%23fed7aa'/><circle cx='50' cy='43' r='15' fill='%23fed7aa'/><circle cx='46' cy='43' r='2' fill='%23000'/><circle cx='54' cy='43' r='2' fill='%23000'/><path d='M48 48 Q50 50, 50 52' stroke='%23ea580c' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%23ea580c' stroke-width='1.5' fill='none'/><path d='M32 30 C35 15, 65 15, 68 30 Z' fill='%23f9fafb'/></svg>",
  // 3. Purple Long hair, Purple shirt
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><path d='M30 40 C20 50, 22 75, 32 80 Z' fill='%236366f1'/><path d='M70 40 C80 50, 78 75, 68 80 Z' fill='%236366f1'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%23818cf8'/><path d='M47 55 h6 v12 h-6 Z' fill='%23fed7aa'/><circle cx='50' cy='43' r='15' fill='%23fed7aa'/><circle cx='46' cy='43' r='2' fill='%23000'/><circle cx='54' cy='43' r='2' fill='%23000'/><path d='M48 48 Q50 50, 50 52' stroke='%23ea580c' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%23ea580c' stroke-width='1.5' fill='none'/><path d='M30 40 C35 20, 65 20, 70 40 Z' fill='%236366f1'/></svg>",
  // 4. White short hair, Magenta shirt, Yellow collar
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%23ec4899'/><path d='M38 72 C42 66, 58 66, 62 72 Z' fill='%23eab308'/><path d='M47 55 h6 v12 h-6 Z' fill='%23fed7aa'/><circle cx='50' cy='43' r='15' fill='%23fed7aa'/><circle cx='46' cy='43' r='2' fill='%23000'/><circle cx='54' cy='43' r='2' fill='%23000'/><path d='M48 48 Q50 50, 50 52' stroke='%23ea580c' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%23ea580c' stroke-width='1.5' fill='none'/><path d='M35 35 C32 25, 45 15, 60 22 C68 25, 65 38, 55 35' fill='%23f9fafb'/></svg>",
  // 5. White ponytail, Yellow shirt
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><circle cx='72' cy='40' r='12' fill='%23f9fafb'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%23eab308'/><path d='M47 55 h6 v12 h-6 Z' fill='%23fed7aa'/><circle cx='50' cy='43' r='15' fill='%23fed7aa'/><circle cx='46' cy='43' r='2' fill='%23000'/><circle cx='54' cy='43' r='2' fill='%23000'/><path d='M48 48 Q50 50, 50 52' stroke='%23ea580c' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%23ea580c' stroke-width='1.5' fill='none'/><path d='M35 32 C35 20, 65 20, 68 32 C60 30, 50 35, 45 42' fill='%23f9fafb'/></svg>",
  // 6. White short, Pink shirt, Blue collar, Teal glasses
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%23ec4899'/><path d='M38 72 C42 66, 58 66, 62 72 Z' fill='%2306b6d4'/><path d='M47 55 h6 v12 h-6 Z' fill='%23fed7aa'/><circle cx='50' cy='43' r='15' fill='%23fed7aa'/><circle cx='44' cy='42' r='4' fill='none' stroke='%230d9488' stroke-width='2.5'/><circle cx='56' cy='42' r='4' fill='none' stroke='%230d9488' stroke-width='2.5'/><path d='M48 42 h4' stroke='%230d9488' stroke-width='2.5'/><path d='M48 48 Q50 50, 50 52' stroke='%23ea580c' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%23ea580c' stroke-width='1.5' fill='none'/><path d='M35 35 C32 25, 68 25, 65 35 Z' fill='%23f9fafb'/></svg>",
  // 7. Purple short, Yellow shirt, White collar
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%23eab308'/><path d='M36 74 L50 66 L64 74 Z' fill='%23f9fafb'/><path d='M47 55 h6 v12 h-6 Z' fill='%23fed7aa'/><circle cx='50' cy='43' r='15' fill='%23fed7aa'/><circle cx='46' cy='43' r='2' fill='%23000'/><circle cx='54' cy='43' r='2' fill='%23000'/><path d='M48 48 Q50 50, 50 52' stroke='%23ea580c' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%23ea580c' stroke-width='1.5' fill='none'/><path d='M35 35 C32 22, 68 22, 65 35 L50 30 Z' fill='%236366f1'/></svg>",
  // 8. White wavy, Pink shirt, Blue scarf
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%23db2777'/><path d='M47 55 h6 v12 h-6 Z' fill='%23fed7aa'/><circle cx='50' cy='43' r='15' fill='%23fed7aa'/><path d='M38 65 C40 60, 60 60, 62 65 C60 72, 40 72, 38 65 Z' fill='%2306b6d4'/><circle cx='46' cy='43' r='2' fill='%23000'/><circle cx='54' cy='43' r='2' fill='%23000'/><path d='M48 48 Q50 50, 50 52' stroke='%23ea580c' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%23ea580c' stroke-width='1.5' fill='none'/><path d='M30 35 C32 20, 68 20, 70 35 C65 33, 55 35, 45 42' fill='%23f9fafb'/></svg>",
  // 9. White bun, Blue shirt, Purple collar
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><circle cx='50' cy='20' r='10' fill='%23f9fafb'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%232563eb'/><path d='M38 72 C42 66, 58 66, 62 72 Z' fill='%236366f1'/><path d='M47 55 h6 v12 h-6 Z' fill='%23fed7aa'/><circle cx='50' cy='43' r='15' fill='%23fed7aa'/><circle cx='46' cy='43' r='2' fill='%23000'/><circle cx='54' cy='43' r='2' fill='%23000'/><path d='M48 48 Q50 50, 50 52' stroke='%23ea580c' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%23ea580c' stroke-width='1.5' fill='none'/><path d='M35 32 C35 22, 65 22, 68 32 Z' fill='%23f9fafb'/></svg>",
  // 10. Purple long, Pink shirt, Apron
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><path d='M30 40 C20 50, 20 75, 25 85 L75 85 C80 75, 80 50, 70 40 Z' fill='%236366f1'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%23ec4899'/><path d='M35 88 V75 H65 V88 Z' fill='%23f9fafb'/><path d='M35 75 L45 68 H55 L65 75 Z' fill='%23f9fafb'/><path d='M47 55 h6 v12 h-6 Z' fill='%23fed7aa'/><circle cx='50' cy='43' r='15' fill='%23fed7aa'/><circle cx='46' cy='43' r='2' fill='%23000'/><circle cx='54' cy='43' r='2' fill='%23000'/><path d='M48 48 Q50 50, 50 52' stroke='%23ea580c' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%23ea580c' stroke-width='1.5' fill='none'/></svg>",
  // 11. White short, Purple shirt, Pink glasses
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%236366f1'/><path d='M47 55 h6 v12 h-6 Z' fill='%23fed7aa'/><circle cx='50' cy='43' r='15' fill='%23fed7aa'/><circle cx='44' cy='42' r='4' fill='none' stroke='%23db2777' stroke-width='2.5'/><circle cx='56' cy='42' r='4' fill='none' stroke='%23db2777' stroke-width='2.5'/><path d='M48 42 h4' stroke='%23db2777' stroke-width='2.5'/><path d='M48 48 Q50 50, 50 52' stroke='%23ea580c' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%23ea580c' stroke-width='1.5' fill='none'/><path d='M32 35 C32 22, 68 22, 68 35 Z' fill='%23f9fafb'/></svg>",
  // 12. Purple bun, Pink shirt, Yellow collar
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><circle cx='50' cy='22' r='8' fill='%236366f1'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%23db2777'/><path d='M38 72 C42 66, 58 66, 62 72 Z' fill='%23eab308'/><path d='M47 55 h6 v12 h-6 Z' fill='%23fed7aa'/><circle cx='50' cy='43' r='15' fill='%23fed7aa'/><circle cx='46' cy='43' r='2' fill='%23000'/><circle cx='54' cy='43' r='2' fill='%23000'/><path d='M48 48 Q50 50, 50 52' stroke='%23ea580c' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%23ea580c' stroke-width='1.5' fill='none'/><path d='M35 32 C35 22, 65 22, 68 32 Z' fill='%236366f1'/></svg>",
  // 13. White hair & beard, Purple shirt
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%236366f1'/><path d='M47 55 h6 v12 h-6 Z' fill='%23fed7aa'/><path d='M35 52 C35 68, 65 68, 65 52 Z' fill='%23f9fafb'/><circle cx='50' cy='43' r='15' fill='%23fed7aa'/><circle cx='46' cy='43' r='2' fill='%23000'/><circle cx='54' cy='43' r='2' fill='%23000'/><path d='M48 48 Q50 50, 50 52' stroke='%23ea580c' stroke-width='2' fill='none'/><path d='M35 32 C35 20, 65 20, 68 32 Z' fill='%23f9fafb'/></svg>",
  // 14. Purple bob, Yellow shirt, Pink collar
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><path d='M32 32 C25 38, 25 55, 34 52 Z' fill='%236366f1'/><path d='M68 32 C75 38, 75 55, 66 52 Z' fill='%236366f1'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%23eab308'/><path d='M38 72 C42 66, 58 66, 62 72 Z' fill='%23ec4899'/><path d='M47 55 h6 v12 h-6 Z' fill='%23fed7aa'/><circle cx='50' cy='43' r='15' fill='%23fed7aa'/><circle cx='46' cy='43' r='2' fill='%23000'/><circle cx='54' cy='43' r='2' fill='%23000'/><path d='M48 48 Q50 50, 50 52' stroke='%23ea580c' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%23ea580c' stroke-width='1.5' fill='none'/><path d='M32 32 C35 18, 65 18, 68 32 Z' fill='%236366f1'/></svg>",
  // 15. White hair, Blue beanie, Purple shirt
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%236366f1'/><path d='M38 72 C42 66, 58 66, 62 72 Z' fill='%23eab308'/><path d='M47 55 h6 v12 h-6 Z' fill='%23fed7aa'/><circle cx='50' cy='43' r='15' fill='%23fed7aa'/><circle cx='46' cy='43' r='2' fill='%23000'/><circle cx='54' cy='43' r='2' fill='%23000'/><path d='M48 48 Q50 50, 50 52' stroke='%23ea580c' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%23ea580c' stroke-width='1.5' fill='none'/><path d='M32 35 C32 20, 68 20, 68 35 Z' fill='%23f9fafb'/><path d='M30 35 C30 25, 70 25, 70 35 Z' fill='%2306b6d4'/></svg>",
  // 16. Orange hair, Yellow shirt, Dark skin
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%23eab308'/><path d='M47 55 h6 v12 h-6 Z' fill='%23c2410c'/><circle cx='50' cy='43' r='15' fill='%23c2410c'/><circle cx='46' cy='43' r='2' fill='%23000'/><circle cx='54' cy='43' r='2' fill='%23000'/><path d='M48 48 Q50 50, 50 52' stroke='%237c2d12' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%237c2d12' stroke-width='1.5' fill='none'/><path d='M30 32 C35 15, 65 15, 70 32 Z' fill='%23f97316'/></svg>",
  // 17. Brown spiky hair, Green shirt, Red collar
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%2310b981'/><path d='M38 72 C42 66, 58 66, 62 72 Z' fill='%23ef4444'/><path d='M47 55 h6 v12 h-6 Z' fill='%23fed7aa'/><circle cx='50' cy='43' r='15' fill='%23fed7aa'/><circle cx='46' cy='43' r='2' fill='%23000'/><circle cx='54' cy='43' r='2' fill='%23000'/><path d='M48 48 Q50 50, 50 52' stroke='%23ea580c' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%23ea580c' stroke-width='1.5' fill='none'/><path d='M28 35 L40 22 L50 28 L60 22 L72 35 Z' fill='%2378350f'/></svg>",
  // 18. Silver hair ponytail, Purple jacket, White shirt
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><circle cx='28' cy='42' r='10' fill='%23cbd5e1'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%236366f1'/><path d='M40 88 L50 72 L60 88 Z' fill='%23f9fafb'/><path d='M47 55 h6 v12 h-6 Z' fill='%23fed7aa'/><circle cx='50' cy='43' r='15' fill='%23fed7aa'/><circle cx='46' cy='43' r='2' fill='%23000'/><circle cx='54' cy='43' r='2' fill='%23000'/><path d='M48 48 Q50 50, 50 52' stroke='%23ea580c' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%23ea580c' stroke-width='1.5' fill='none'/><path d='M32 32 C35 22, 65 22, 68 32 Z' fill='%23cbd5e1'/></svg>",
  // 19. Black curly hair, Blue shirt, Red collar, Warm brown skin
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%233b82f6'/><path d='M38 72 C42 66, 58 66, 62 72 Z' fill='%23ef4444'/><path d='M47 55 h6 v12 h-6 Z' fill='%23b45309'/><circle cx='50' cy='43' r='15' fill='%23b45309'/><circle cx='46' cy='43' r='2' fill='%23000'/><circle cx='54' cy='43' r='2' fill='%23000'/><path d='M48 48 Q50 50, 50 52' stroke='%2378350f' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%2378350f' stroke-width='1.5' fill='none'/><circle cx='38' cy='30' r='8' fill='%231e293b'/><circle cx='50' cy='26' r='9' fill='%231e293b'/><circle cx='62' cy='30' r='8' fill='%231e293b'/><path d='M30 35 Q50 30, 70 35 Z' fill='%231e293b'/></svg>",
  // 20. Golden wavy hair, Pink shirt, Blue glasses
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%23ec4899'/><path d='M47 55 h6 v12 h-6 Z' fill='%23fed7aa'/><circle cx='50' cy='43' r='15' fill='%23fed7aa'/><circle cx='44' cy='42' r='4' fill='none' stroke='%232563eb' stroke-width='2.5'/><circle cx='56' cy='42' r='4' fill='none' stroke='%232563eb' stroke-width='2.5'/><path d='M48 42 h4' stroke='%232563eb' stroke-width='2.5'/><path d='M48 48 Q50 50, 50 52' stroke='%23ea580c' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%23ea580c' stroke-width='1.5' fill='none'/><path d='M30 32 C35 15, 65 15, 70 32 C65 30, 50 32, 42 40' fill='%23f59e0b'/></svg>",
  // 21. Beanie cap, orange hair, dark skin
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%232563eb'/><path d='M47 55 h6 v12 h-6 Z' fill='%23c2410c'/><circle cx='50' cy='43' r='15' fill='%23c2410c'/><circle cx='46' cy='43' r='2' fill='%23000'/><circle cx='54' cy='43' r='2' fill='%23000'/><path d='M48 48 Q50 50, 50 52' stroke='%237c2d12' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%237c2d12' stroke-width='1.5' fill='none'/><path d='M30 35 C30 20, 70 20, 70 35 Z' fill='%23f97316'/><path d='M28 35 C28 25, 72 25, 72 35 Z' fill='%23ec4899'/></svg>",
  // 22. Short curly hair (white), blue shirt, peach skin
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%233b82f6'/><path d='M47 55 h6 v12 h-6 Z' fill='%23fed7aa'/><circle cx='50' cy='43' r='15' fill='%23fed7aa'/><circle cx='46' cy='43' r='2' fill='%23000'/><circle cx='54' cy='43' r='2' fill='%23000'/><path d='M48 48 Q50 50, 50 52' stroke='%23ea580c' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%23ea580c' stroke-width='1.5' fill='none'/><circle cx='38' cy='32' r='7' fill='%23f9fafb'/><circle cx='50' cy='28' r='8' fill='%23f9fafb'/><circle cx='62' cy='32' r='7' fill='%23f9fafb'/></svg>",
  // 23. High ponytail (purple), pink dress, white collar, peach skin
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><circle cx='68' cy='32' r='10' fill='%236366f1'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%23ec4899'/><path d='M36 74 L50 68 L64 74 Z' fill='%23f9fafb'/><path d='M47 55 h6 v12 h-6 Z' fill='%23fed7aa'/><circle cx='50' cy='43' r='15' fill='%23fed7aa'/><circle cx='46' cy='43' r='2' fill='%23000'/><circle cx='54' cy='43' r='2' fill='%23000'/><path d='M48 48 Q50 50, 50 52' stroke='%23ea580c' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%23ea580c' stroke-width='1.5' fill='none'/><path d='M35 32 C35 22, 65 22, 68 32 Z' fill='%236366f1'/></svg>",
  // 24. Wavy white hair, purple shirt, red glasses, peach skin
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%236366f1'/><path d='M47 55 h6 v12 h-6 Z' fill='%23fed7aa'/><circle cx='50' cy='43' r='15' fill='%23fed7aa'/><circle cx='44' cy='42' r='4' fill='none' stroke='%23ef4444' stroke-width='2.5'/><circle cx='56' cy='42' r='4' fill='none' stroke='%23ef4444' stroke-width='2.5'/><path d='M48 42 h4' stroke='%23ef4444' stroke-width='2.5'/><path d='M48 48 Q50 50, 50 52' stroke='%23ea580c' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%23ea580c' stroke-width='1.5' fill='none'/><path d='M30 35 C32 20, 68 20, 70 35 C65 33, 55 35, 42 40' fill='%23f9fafb'/></svg>",
  // 25. Spiky purple hair, yellow jacket, blue shirt, peach skin
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%23eab308'/><path d='M40 88 L50 72 L60 88 Z' fill='%232563eb'/><path d='M47 55 h6 v12 h-6 Z' fill='%23fed7aa'/><circle cx='50' cy='43' r='15' fill='%23fed7aa'/><circle cx='46' cy='43' r='2' fill='%23000'/><circle cx='54' cy='43' r='2' fill='%23000'/><path d='M48 48 Q50 50, 50 52' stroke='%23ea580c' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%23ea580c' stroke-width='1.5' fill='none'/><path d='M28 35 L40 20 L50 26 L60 20 L72 35 Z' fill='%236366f1'/></svg>",
  // 26. White hair bob, green shirt, yellow necklace, peach skin
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%2310b981'/><circle cx='50' cy='66' r='6' fill='%23eab308'/><path d='M47 55 h6 v12 h-6 Z' fill='%23fed7aa'/><circle cx='50' cy='43' r='15' fill='%23fed7aa'/><circle cx='46' cy='43' r='2' fill='%23000'/><circle cx='54' cy='43' r='2' fill='%23000'/><path d='M48 48 Q50 50, 50 52' stroke='%23ea580c' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%23ea580c' stroke-width='1.5' fill='none'/><path d='M32 32 C35 20, 65 20, 68 32 Z' fill='%23f9fafb'/></svg>",
  // 27. Short black hair, orange shirt, blue collar, warm brown skin
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%23f97316'/><path d='M38 72 C42 66, 58 66, 62 72 Z' fill='%232563eb'/><path d='M47 55 h6 v12 h-6 Z' fill='%23b45309'/><circle cx='50' cy='43' r='15' fill='%23b45309'/><circle cx='46' cy='43' r='2' fill='%23000'/><circle cx='54' cy='43' r='2' fill='%23000'/><path d='M48 48 Q50 50, 50 52' stroke='%2378350f' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%2378350f' stroke-width='1.5' fill='none'/><path d='M32 35 C35 22, 65 22, 68 35 L50 28 Z' fill='%231e293b'/></svg>",
  // 28. Silver spiky hair, purple shirt, peach skin
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%236366f1'/><path d='M47 55 h6 v12 h-6 Z' fill='%23fed7aa'/><circle cx='50' cy='43' r='15' fill='%23fed7aa'/><circle cx='46' cy='43' r='2' fill='%23000'/><circle cx='54' cy='43' r='2' fill='%23000'/><path d='M48 48 Q50 50, 50 52' stroke='%23ea580c' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%23ea580c' stroke-width='1.5' fill='none'/><path d='M28 35 L40 22 L50 28 L60 22 L72 35 Z' fill='%23cbd5e1'/></svg>",
  // 29. Curly purple hair, yellow shirt, red glasses, peach skin
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%23eab308'/><path d='M47 55 h6 v12 h-6 Z' fill='%23fed7aa'/><circle cx='50' cy='43' r='15' fill='%23fed7aa'/><circle cx='44' cy='42' r='4' fill='none' stroke='%23ef4444' stroke-width='2.5'/><circle cx='56' cy='42' r='4' fill='none' stroke='%23ef4444' stroke-width='2.5'/><path d='M48 42 h4' stroke='%23ef4444' stroke-width='2.5'/><path d='M48 48 Q50 50, 50 52' stroke='%23ea580c' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%23ea580c' stroke-width='1.5' fill='none'/><circle cx='38' cy='32' r='7' fill='%236366f1'/><circle cx='50' cy='28' r='8' fill='%236366f1'/><circle cx='62' cy='32' r='7' fill='%236366f1'/></svg>",
  // 30. White hair bun, magenta shirt, blue scarf, peach skin
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><circle cx='50' cy='22' r='8' fill='%23f9fafb'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%23ec4899'/><path d='M38 72 C42 66, 58 66, 62 72 Z' fill='%232563eb'/><path d='M47 55 h6 v12 h-6 Z' fill='%23fed7aa'/><circle cx='50' cy='43' r='15' fill='%23fed7aa'/><circle cx='46' cy='43' r='2' fill='%23000'/><circle cx='54' cy='43' r='2' fill='%23000'/><path d='M48 48 Q50 50, 50 52' stroke='%23ea580c' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%23ea580c' stroke-width='1.5' fill='none'/><path d='M35 32 C35 22, 65 22, 68 32 Z' fill='%23f9fafb'/></svg>",
  // 31. Long purple hair, green shirt, peach skin
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><path d='M30 40 C20 50, 22 75, 32 85 Z' fill='%236366f1'/><path d='M70 40 C80 50, 78 75, 68 85 Z' fill='%236366f1'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%2310b981'/><path d='M47 55 h6 v12 h-6 Z' fill='%23fed7aa'/><circle cx='50' cy='43' r='15' fill='%23fed7aa'/><circle cx='46' cy='43' r='2' fill='%23000'/><circle cx='54' cy='43' r='2' fill='%23000'/><path d='M48 48 Q50 50, 50 52' stroke='%23ea580c' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%23ea580c' stroke-width='1.5' fill='none'/><path d='M30 40 C35 20, 65 20, 70 40 Z' fill='%236366f1'/></svg>",
  // 32. White short hair, yellow collar, red shirt, peach skin
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%23ef4444'/><path d='M38 72 C42 66, 58 66, 62 72 Z' fill='%23eab308'/><path d='M47 55 h6 v12 h-6 Z' fill='%23fed7aa'/><circle cx='50' cy='43' r='15' fill='%23fed7aa'/><circle cx='46' cy='43' r='2' fill='%23000'/><circle cx='54' cy='43' r='2' fill='%23000'/><path d='M48 48 Q50 50, 50 52' stroke='%23ea580c' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%23ea580c' stroke-width='1.5' fill='none'/><path d='M35 32 C35 20, 65 20, 68 32 C60 30, 50 35, 45 42' fill='%23f9fafb'/></svg>",
  // 33. Purple hair bun, blue shirt, white collar, peach skin
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><circle cx='50' cy='22' r='8' fill='%236366f1'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%232563eb'/><path d='M36 74 L50 66 L64 74 Z' fill='%23f9fafb'/><path d='M47 55 h6 v12 h-6 Z' fill='%23fed7aa'/><circle cx='50' cy='43' r='15' fill='%23fed7aa'/><circle cx='46' cy='43' r='2' fill='%23000'/><circle cx='54' cy='43' r='2' fill='%23000'/><path d='M48 48 Q50 50, 50 52' stroke='%23ea580c' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%23ea580c' stroke-width='1.5' fill='none'/><path d='M35 32 C35 22, 65 22, 68 32 Z' fill='%236366f1'/></svg>",
  // 34. White hair, pink cap, purple shirt, peach skin
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%236366f1'/><path d='M47 55 h6 v12 h-6 Z' fill='%23fed7aa'/><circle cx='50' cy='43' r='15' fill='%23fed7aa'/><circle cx='46' cy='43' r='2' fill='%23000'/><circle cx='54' cy='43' r='2' fill='%23000'/><path d='M48 48 Q50 50, 50 52' stroke='%23ea580c' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%23ea580c' stroke-width='1.5' fill='none'/><path d='M32 35 C32 20, 68 20, 68 35 Z' fill='%23f9fafb'/><path d='M30 35 C30 25, 70 25, 70 35 Z' fill='%23ec4899'/></svg>",
  // 35. Short black hair, purple shirt, yellow collar, dark skin
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><circle cx='50' cy='50' r='48' fill='%230e111d'/><path d='M22 88 C25 68, 75 68, 78 88' fill='%236366f1'/><path d='M38 72 C42 66, 58 66, 62 72 Z' fill='%23eab308'/><path d='M47 55 h6 v12 h-6 Z' fill='%23c2410c'/><circle cx='50' cy='43' r='15' fill='%23c2410c'/><circle cx='46' cy='43' r='2' fill='%23000'/><circle cx='54' cy='43' r='2' fill='%23000'/><path d='M48 48 Q50 50, 50 52' stroke='%237c2d12' stroke-width='2' fill='none'/><path d='M46 50 Q50 54, 54 50' stroke='%237c2d12' stroke-width='1.5' fill='none'/><path d='M32 35 C35 22, 65 22, 68 35 L50 28 Z' fill='%231e293b'/></svg>"
];

export const Header = () => {
  const { user, updateUser } = useAuthStore();
  const { darkMode, toggleDarkMode } = useUIStore();
  const { cycle } = useGoalStore();
  const location = useLocation();

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [tempName, setTempName] = useState('');
  const [tempAvatar, setTempAvatar] = useState('');
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);

  const crumbs = BREADCRUMBS[location.pathname] || [];
  const activeWindow = cycle ? getActiveWindow(cycle) : null;
  const windowLabel = getWindowLabel(activeWindow);
  const windowColor = activeWindow ? WINDOW_COLORS[activeWindow] : null;

  const openProfileModal = () => {
    setTempName(user?.name || '');
    setTempAvatar(user?.profilePicture || '');
    setShowProfileModal(false); // Force close any state
    setShowProfileModal(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image size must be under 2MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 120;
        const MAX_HEIGHT = 120;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const base64 = canvas.toDataURL('image/jpeg', 0.8);
        setTempAvatar(base64);
        toast.success('Image loaded and optimized!');
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async () => {
    if (!tempName.trim()) {
      toast.error('Name cannot be empty.');
      return;
    }
    setSaving(true);
    try {
      const res = await authService.updateProfile({ name: tempName, profilePicture: tempAvatar });
      updateUser(res.data.data);
      toast.success('Profile updated successfully');
      setShowProfileModal(false);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <header className="h-14 flex items-center justify-between px-6 flex-shrink-0 transition-colors duration-200"
      style={{
        background: 'var(--color-surface)',
        borderBottom: '1px solid var(--color-border)',
      }}>

      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 text-sm">
        {crumbs.map((crumb, i) => (
          <span key={i} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight size={12} style={{ color: 'var(--color-text-muted)' }} />}
            <span
              style={{
                color: i === crumbs.length - 1
                  ? 'var(--color-text-primary)'
                  : 'var(--color-text-muted)',
                fontWeight: i === crumbs.length - 1 ? '600' : '400',
              }}
            >
              {crumb}
            </span>
          </span>
        ))}
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2">
        {/* Active window indicator */}
        {activeWindow && windowColor && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium"
            style={{ background: windowColor.bg, color: windowColor.text }}>
            <span className="w-1.5 h-1.5 rounded-full"
              style={{ background: windowColor.dot }} aria-hidden="true" />
            {windowLabel}
          </div>
        )}

        {/* Dark mode toggle */}
        <button
          type="button"
          onClick={toggleDarkMode}
          className="w-9 h-9 rounded-lg flex items-center justify-center
                     transition-colors duration-200"
          style={{
            background: 'var(--color-surface-2)',
            color: 'var(--color-text-secondary)',
            border: '1px solid var(--color-border)',
          }}
          aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {darkMode
            ? <Sun size={15} aria-hidden="true" />
            : <Moon size={15} aria-hidden="true" />}
        </button>

        {/* Notification Center */}
        <NotificationCenter />

        {/* User avatar */}
        <button
          type="button"
          onClick={openProfileModal}
          className="flex items-center gap-2.5 ml-1 cursor-pointer hover:opacity-90 active:scale-95 transition-all p-1 rounded-xl hover:bg-gray-50/50 dark:hover:bg-white/[0.03]"
          aria-label="Open profile settings"
          title="View profile settings"
        >
          {user?.profilePicture ? (
            <img
              src={user.profilePicture}
              alt={user.name}
              className="w-8 h-8 rounded-full object-cover flex-shrink-0 border border-gray-100 dark:border-gray-800 shadow-sm"
            />
          ) : (
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0"
              style={{
                background: 'var(--color-surface-2)',
                color: 'var(--color-text-primary)',
                border: '1px solid var(--color-border-strong)',
              }}>
              {user?.name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
            </div>
          )}
          <div className="hidden md:block text-left">
            <p className="text-xs font-bold leading-none mb-0.5"
              style={{ color: 'var(--color-text-primary)' }}>
              {user?.name?.split(' ')[0]}
            </p>
            <p className="text-[10px] capitalize leading-none"
              style={{ color: 'var(--color-text-muted)' }}>
              {user?.role}
            </p>
          </div>
        </button>
      </div>

      {/* Profile settings modal */}
      <Modal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        title="My Profile Settings"
        size="md"
      >
        <div className="space-y-6 py-2">
          {/* Avatar editor section */}
          <div className="flex flex-col items-center gap-3 border-b border-gray-100 dark:border-gray-800 pb-5">
            <div className="relative group">
              <div 
                className="w-20 h-20 rounded-full overflow-hidden border-2 border-primary/20 flex items-center justify-center bg-gray-50 dark:bg-gray-800/50 relative shadow-md"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files[0];
                  if (file) handleFileChange({ target: { files: [file] } });
                }}
              >
                {tempAvatar ? (
                  <img src={tempAvatar} alt="preview" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xl font-bold text-gray-400">
                    {tempName?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                  </span>
                )}
                
                {/* Upload overlay */}
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center cursor-pointer text-white text-[9px] font-bold"
                >
                  <Upload size={14} className="mb-1 text-white" />
                  <span>UPLOAD</span>
                </div>
              </div>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="image/*" 
                className="hidden" 
              />
            </div>
            
            <div className="text-center">
              <button 
                type="button" 
                onClick={() => fileInputRef.current?.click()}
                className="text-xs font-semibold text-primary hover:underline flex items-center gap-1.5 justify-center"
              >
                <Upload size={11} /> Upload photo from device
              </button>
              <p className="text-[10px] text-gray-400 mt-1">Supports Drag & Drop, JPG or PNG (Auto-compressed)</p>
            </div>

            {/* Presets Grid */}
            <div className="w-full mt-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400 text-center mb-2.5">Or Choose an Avatar Preset</p>
              <div className="grid grid-cols-5 gap-2.5 max-w-[280px] mx-auto bg-gray-50/50 dark:bg-gray-800/25 p-3 rounded-2xl border border-gray-100/50 dark:border-gray-800/50">
                {PRESET_AVATARS.map((url, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setTempAvatar(url)}
                    className={`w-9 h-9 rounded-full overflow-hidden border-2 transition-all hover:scale-105 active:scale-95 mx-auto ${tempAvatar === url ? 'border-primary ring-2 ring-primary-light scale-105 shadow-sm' : 'border-transparent'}`}
                  >
                    <img src={url} alt={`preset-${idx}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Form details section */}
          <div className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                <input
                  type="text"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  className="input-field pl-9"
                  placeholder="Enter your name"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                  <input
                    type="text"
                    value={user?.email}
                    disabled
                    className="input-field pl-9 bg-gray-50/50 dark:bg-gray-800/25 opacity-70 cursor-not-allowed"
                  />
                </div>
              </div>
              <div>
                <label className="label">Department</label>
                <div className="relative">
                  <Building className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                  <input
                    type="text"
                    value={user?.department || 'N/A'}
                    disabled
                    className="input-field pl-9 bg-gray-50/50 dark:bg-gray-800/25 opacity-70 cursor-not-allowed"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">System Role</label>
                <div className="relative">
                  <Shield className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                  <input
                    type="text"
                    value={user?.role}
                    disabled
                    className="input-field pl-9 capitalize bg-gray-50/50 dark:bg-gray-800/25 opacity-70 cursor-not-allowed font-semibold text-primary"
                  />
                </div>
              </div>
              {user?.managerId && (
                <div>
                  <label className="label">Reporting Manager</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                    <input
                      type="text"
                      value={user?.managerId?.name || 'Assigned Manager'}
                      disabled
                      className="input-field pl-9 bg-gray-50/50 dark:bg-gray-800/25 opacity-70 cursor-not-allowed"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex justify-end gap-3 pt-3 border-t border-gray-100 dark:border-gray-800">
            <Button variant="secondary" onClick={() => setShowProfileModal(false)}>Cancel</Button>
            <Button loading={saving} onClick={handleSaveProfile}>Save Changes</Button>
          </div>
        </div>
      </Modal>
    </header>
  );
};
