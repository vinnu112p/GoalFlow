# 🎯 GoalFlow — In-House Goal Setting & Tracking Portal
### AtomQuest Hackathon 1.0 — Full Implementation Blueprint

---

## 📋 Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack](#2-tech-stack)
3. [Folder Structure](#3-folder-structure)
4. [Design System & UI Theme](#4-design-system--ui-theme)
5. [MongoDB Atlas — Data Models](#5-mongodb-atlas--data-models)
6. [Backend Architecture — API Routes](#6-backend-architecture--api-routes)
7. [Frontend Components — Detailed Breakdown](#7-frontend-components--detailed-breakdown)
8. [Role-Based Flows](#8-role-based-flows)
9. [Core Logic — Validations & Scoring](#9-core-logic--validations--scoring)
10. [Good-to-Have Features (Bonus)](#10-good-to-have-features-bonus)
11. [Unique Differentiators](#11-unique-differentiators)
12. [Submission Deliverables Roadmap](#12-submission-deliverables-roadmap)
13. [Architecture Diagram Guide](#13-architecture-diagram-guide)
14. [AI Prompts for Development](#14-ai-prompts-for-development)
15. [Evaluation Criteria Checklist](#15-evaluation-criteria-checklist)

---

## 1. Project Overview

**GoalFlow** is a digital Goal Setting & Tracking Portal replacing spreadsheets, emails, and offline review cycles with a clean, animated, role-aware web application. It supports three personas — Employee, Manager (L1), and Admin/HR — through the full goal lifecycle: creation → approval → quarterly check-ins → reporting.

### Core Problems Solved
- No real-time visibility into team goal progress
- Manual spreadsheet-based goal tracking (error-prone)
- Delayed manager approval over email
- No structured quarterly check-in mechanism
- No audit trail for goal changes post-lock

### Key Terminology (from BRD)
| Term | Meaning |
|------|---------|
| **Thrust Area** | Department/strategic category a goal belongs to |
| **UoM** | Unit of Measurement — Numeric, %, Timeline, Zero-based |
| **Weightage** | % importance of a goal (total must = 100%, min 10%, max 8 goals) |
| **Shared Goals** | KPIs pushed by Admin/Manager to multiple employees (title+target locked, weightage editable) |
| **Lock Date** | Date after Manager approval; goals frozen unless Admin unlocks |
| **Check-in Window** | Quarterly period when employees log actual achievement |
| **Progress Score** | System-computed score per UoM formula (tracking only, not rating) |

---

## 2. Tech Stack

### Frontend
| Tool | Version | Purpose |
|------|---------|---------|
| **React** | 18.x | UI Framework |
| **Vite** | 5.x | Build tool (fast HMR) |
| **Tailwind CSS** | 3.x | Utility-first styling |
| **Framer Motion** | 11.x | Page transitions, component animations, staggered reveals |
| **GSAP** | 3.x | Complex timeline animations (dashboard counters, progress rings) |
| **React Router DOM** | 6.x | Client-side routing |
| **Zustand** | 4.x | Global state management (lightweight, no Redux overhead) |
| **React Hook Form** | 7.x | Form management + validation |
| **Zod** | 3.x | Schema validation (shared with backend) |
| **Recharts** | 2.x | Analytics charts (QoQ trends, heatmaps) |
| **React-Confetti** | latest | Celebration on goal approval |
| **React Hot Toast** | 2.x | Toast notifications |
| **Lucide React** | latest | Icon library |
| **date-fns** | 3.x | Date formatting and window calculations |
| **axios** | 1.x | HTTP client |

### Backend
| Tool | Version | Purpose |
|------|---------|---------|
| **Node.js** | 20.x LTS | Runtime |
| **Express.js** | 4.x | REST API framework |
| **MongoDB Atlas** | latest | Cloud database (free tier) |
| **Mongoose** | 8.x | ODM for MongoDB |
| **JWT (jsonwebtoken)** | 9.x | Authentication tokens |
| **bcryptjs** | 2.x | Password hashing |
| **node-cron** | 3.x | Scheduled jobs (check-in window enforcement, escalations) |
| **nodemailer** | 6.x | Email notifications |
| **xlsx** | 0.18.x | Excel/CSV export |
| **express-validator** | 7.x | Server-side input validation |
| **helmet** | 7.x | Security headers |
| **cors** | 2.x | Cross-origin requests |
| **morgan** | 1.x | Request logging |
| **dotenv** | 16.x | Environment variables |

### DevOps & Hosting
| Tool | Purpose |
|------|---------|
| **Vercel** | Frontend hosting (free tier) |
| **Railway / Render** | Backend hosting (free tier) |
| **MongoDB Atlas** | Database (free M0 cluster) |
| **GitHub** | Version control + CI/CD via Vercel auto-deploy |

---

## 3. Folder Structure

```
goalflow/
├── client/                          # React Frontend (Vite)
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── assets/                  # Static images, illustrations
│   │   ├── components/
│   │   │   ├── ui/                  # Reusable base components
│   │   │   │   ├── Button.jsx
│   │   │   │   ├── Badge.jsx
│   │   │   │   ├── Card.jsx
│   │   │   │   ├── Modal.jsx
│   │   │   │   ├── Tooltip.jsx
│   │   │   │   ├── ProgressRing.jsx
│   │   │   │   ├── ProgressBar.jsx
│   │   │   │   ├── WeightageBar.jsx  # Shows 100% visual fill
│   │   │   │   ├── StatusBadge.jsx
│   │   │   │   ├── EmptyState.jsx
│   │   │   │   └── LoadingSpinner.jsx
│   │   │   ├── layout/
│   │   │   │   ├── Sidebar.jsx       # Role-aware navigation
│   │   │   │   ├── Header.jsx        # Top bar with user info
│   │   │   │   ├── PageWrapper.jsx   # Framer Motion page wrapper
│   │   │   │   └── AuthLayout.jsx
│   │   │   ├── goals/
│   │   │   │   ├── GoalCard.jsx      # Individual goal display
│   │   │   │   ├── GoalForm.jsx      # Create/Edit goal form
│   │   │   │   ├── GoalSheet.jsx     # Full goal sheet for an employee
│   │   │   │   ├── SharedGoalBadge.jsx
│   │   │   │   ├── WeightageValidator.jsx  # Real-time 100% check
│   │   │   │   ├── UoMSelector.jsx
│   │   │   │   └── AchievementInput.jsx    # Quarterly log input
│   │   │   ├── dashboard/
│   │   │   │   ├── StatCard.jsx      # Animated number counter
│   │   │   │   ├── CompletionHeatmap.jsx
│   │   │   │   ├── TeamProgressTable.jsx
│   │   │   │   └── QuarterTimeline.jsx
│   │   │   ├── checkin/
│   │   │   │   ├── CheckInForm.jsx
│   │   │   │   ├── CheckInComment.jsx
│   │   │   │   └── CheckInHistory.jsx
│   │   │   ├── admin/
│   │   │   │   ├── CycleManager.jsx
│   │   │   │   ├── UserManager.jsx
│   │   │   │   ├── AuditLog.jsx
│   │   │   │   └── GoalUnlocker.jsx
│   │   │   └── analytics/
│   │   │       ├── QoQChart.jsx
│   │   │       ├── ThrustAreaChart.jsx
│   │   │       └── ManagerEffectivenessTable.jsx
│   │   ├── pages/
│   │   │   ├── auth/
│   │   │   │   ├── Login.jsx
│   │   │   │   └── ForgotPassword.jsx
│   │   │   ├── employee/
│   │   │   │   ├── EmployeeDashboard.jsx
│   │   │   │   ├── MyGoals.jsx
│   │   │   │   ├── CreateGoal.jsx
│   │   │   │   └── QuarterlyUpdate.jsx
│   │   │   ├── manager/
│   │   │   │   ├── ManagerDashboard.jsx
│   │   │   │   ├── TeamGoals.jsx
│   │   │   │   ├── ApprovalQueue.jsx
│   │   │   │   └── CheckInModule.jsx
│   │   │   ├── admin/
│   │   │   │   ├── AdminDashboard.jsx
│   │   │   │   ├── CycleConfig.jsx
│   │   │   │   ├── OrgManagement.jsx
│   │   │   │   ├── AuditLogs.jsx
│   │   │   │   ├── Reports.jsx
│   │   │   │   └── SharedGoalPush.jsx
│   │   │   └── shared/
│   │   │       ├── NotFound.jsx
│   │   │       └── Unauthorized.jsx
│   │   ├── hooks/
│   │   │   ├── useAuth.js
│   │   │   ├── useGoals.js
│   │   │   ├── useCheckIn.js
│   │   │   ├── useWeightage.js       # Real-time weightage sum
│   │   │   └── useCheckInWindow.js   # Current active quarter logic
│   │   ├── store/
│   │   │   ├── authStore.js          # Zustand: user, role, token
│   │   │   ├── goalStore.js
│   │   │   └── uiStore.js            # sidebar open, theme, loading
│   │   ├── services/
│   │   │   ├── api.js                # axios instance + interceptors
│   │   │   ├── auth.service.js
│   │   │   ├── goal.service.js
│   │   │   ├── checkin.service.js
│   │   │   ├── report.service.js
│   │   │   └── admin.service.js
│   │   ├── utils/
│   │   │   ├── progressScore.js      # UoM formula calculators
│   │   │   ├── checkInWindow.js      # Quarter window logic
│   │   │   ├── exportHelpers.js
│   │   │   └── constants.js          # UoM types, statuses, quarters
│   │   ├── router/
│   │   │   ├── index.jsx             # Route definitions
│   │   │   ├── ProtectedRoute.jsx    # Role-based guard
│   │   │   └── RoleRedirect.jsx      # Auto-route by role on login
│   │   ├── styles/
│   │   │   └── globals.css           # Tailwind base + custom CSS vars
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
│
├── server/                          # Node.js + Express Backend
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js                # MongoDB Atlas connection
│   │   │   └── constants.js         # Quarter windows, UoM types
│   │   ├── models/
│   │   │   ├── User.model.js
│   │   │   ├── Goal.model.js
│   │   │   ├── GoalSheet.model.js
│   │   │   ├── CheckIn.model.js
│   │   │   ├── AuditLog.model.js
│   │   │   ├── Cycle.model.js
│   │   │   ├── SharedGoal.model.js
│   │   │   └── Escalation.model.js
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   ├── goal.routes.js
│   │   │   ├── checkin.routes.js
│   │   │   ├── report.routes.js
│   │   │   ├── admin.routes.js
│   │   │   └── user.routes.js
│   │   ├── controllers/
│   │   │   ├── auth.controller.js
│   │   │   ├── goal.controller.js
│   │   │   ├── checkin.controller.js
│   │   │   ├── report.controller.js
│   │   │   └── admin.controller.js
│   │   ├── middleware/
│   │   │   ├── auth.middleware.js    # JWT verify + role extraction
│   │   │   ├── role.middleware.js    # requireRole('admin') etc.
│   │   │   ├── audit.middleware.js   # Auto-log changes post-lock
│   │   │   └── rateLimit.middleware.js
│   │   ├── services/
│   │   │   ├── goal.service.js       # Business logic
│   │   │   ├── notification.service.js # Email triggers
│   │   │   ├── export.service.js     # CSV/Excel generation
│   │   │   └── escalation.service.js # Cron-based escalations
│   │   ├── jobs/
│   │   │   └── cronJobs.js           # node-cron schedules
│   │   └── app.js                    # Express app setup
│   ├── server.js                     # Entry point
│   ├── .env
│   └── package.json
│
├── docs/                            # Submission documents
│   ├── architecture-diagram.png
│   ├── architecture-diagram.drawio
│   ├── api-documentation.md
│   └── demo-credentials.md
│
├── README.md
└── .gitignore
```

---

## 4. Design System & UI Theme

### Philosophy
Clean, modern, light-first. Think **Linear.app meets Notion** — every interaction feels instant and intentional. No clutter. Data is the star; UI serves it. Animations are purposeful — they communicate state, not just decoration.

### Color Palette

```css
/* globals.css — CSS Variables */
:root {
  /* Brand */
  --color-primary:      #4F46E5;  /* Indigo 600 — main CTAs */
  --color-primary-light:#EEF2FF;  /* Indigo 50 — hover bg */
  --color-primary-dark: #3730A3;  /* Indigo 800 — pressed */

  /* Semantic */
  --color-success:      #10B981;  /* Emerald 500 — on-track, approved */
  --color-warning:      #F59E0B;  /* Amber 500 — pending, rework */
  --color-danger:       #EF4444;  /* Red 500 — rejected, overdue */
  --color-info:         #3B82F6;  /* Blue 500 — informational */

  /* Neutrals */
  --color-bg:           #F9FAFB;  /* Gray 50 — app background */
  --color-surface:      #FFFFFF;  /* Card backgrounds */
  --color-border:       #E5E7EB;  /* Gray 200 */
  --color-text-primary: #111827;  /* Gray 900 */
  --color-text-secondary:#6B7280; /* Gray 500 */
  --color-text-muted:   #9CA3AF;  /* Gray 400 */

  /* Sidebar */
  --color-sidebar-bg:   #1E1B4B;  /* Indigo 950 — dark sidebar */
  --color-sidebar-text: #C7D2FE;  /* Indigo 200 */
  --color-sidebar-active:#4F46E5; /* Indigo 600 */

  /* Shadows */
  --shadow-sm: 0 1px 3px rgba(0,0,0,0.06);
  --shadow-md: 0 4px 16px rgba(0,0,0,0.08);
  --shadow-lg: 0 8px 32px rgba(0,0,0,0.12);
}
```

### Typography
```
Font: "Plus Jakarta Sans" (Google Fonts) — modern, professional, not overused
Heading: 600–700 weight
Body: 400–500 weight
Mono (audit logs, IDs): "JetBrains Mono"
```

### Tailwind Config Extensions
```js
// tailwind.config.js
module.exports = {
  content: ['./src/**/*.{jsx,js}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#4F46E5', light: '#EEF2FF', dark: '#3730A3' },
        sidebar: '#1E1B4B',
        success: '#10B981',
        warning: '#F59E0B',
        danger: '#EF4444',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      animation: {
        'slide-in': 'slideIn 0.3s ease-out',
        'fade-up': 'fadeUp 0.4s ease-out',
        'count-up': 'countUp 0.6s ease-out',
      },
    },
  },
};
```

### Animation Patterns

**Framer Motion — Page Transitions**
```jsx
// PageWrapper.jsx
const pageVariants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
  exit:    { opacity: 0, y: -8, transition: { duration: 0.2 } },
};

export const PageWrapper = ({ children }) => (
  <AnimatePresence mode="wait">
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit">
      {children}
    </motion.div>
  </AnimatePresence>
);
```

**Framer Motion — Staggered List**
```jsx
// Used in GoalSheet, TeamProgressTable, etc.
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } }
};
const item = {
  hidden: { opacity: 0, x: -12 },
  show:   { opacity: 1, x: 0, transition: { duration: 0.3 } }
};
```

**GSAP — Dashboard Counter Animation**
```jsx
// StatCard.jsx — GSAP CountUp on mount
useEffect(() => {
  gsap.from(countRef.current, {
    textContent: 0,
    duration: 1.2,
    ease: 'power2.out',
    snap: { textContent: 1 },
    onUpdate: function() {
      countRef.current.textContent = Math.round(this.targets()[0].textContent);
    }
  });
}, [value]);
```

**GSAP — Progress Ring**
```jsx
// ProgressRing.jsx — Animated SVG circle on data load
gsap.fromTo(circleRef.current,
  { strokeDashoffset: circumference },
  { strokeDashoffset: circumference - (percent / 100) * circumference,
    duration: 1.5, ease: 'power3.out' }
);
```

**Framer Motion — Modal**
```jsx
const modalVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.2, ease: 'easeOut' } },
};
```

---

## 5. MongoDB Atlas — Data Models

### User Schema
```js
// models/User.model.js
const userSchema = new mongoose.Schema({
  name:        { type: String, required: true },
  email:       { type: String, required: true, unique: true },
  password:    { type: String, required: true }, // bcrypt hashed
  role:        { type: String, enum: ['employee', 'manager', 'admin'], default: 'employee' },
  department:  { type: String },
  managerId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  isActive:    { type: Boolean, default: true },
  createdAt:   { type: Date, default: Date.now },
});
```

### Goal Schema
```js
// models/Goal.model.js
const goalSchema = new mongoose.Schema({
  employeeId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  cycleId:      { type: mongoose.Schema.Types.ObjectId, ref: 'Cycle', required: true },
  thrustArea:   { type: String, required: true },
  title:        { type: String, required: true },
  description:  { type: String },
  uom:          { type: String, enum: ['numeric_min', 'numeric_max', 'timeline', 'zero'], required: true },
  target:       { type: Number },           // null for timeline/zero
  targetDate:   { type: Date },             // for timeline UoM
  weightage:    { type: Number, required: true, min: 10, max: 100 },
  status:       { type: String, enum: ['draft', 'submitted', 'approved', 'returned'], default: 'draft' },
  isLocked:     { type: Boolean, default: false },
  isShared:     { type: Boolean, default: false },
  sharedFrom:   { type: mongoose.Schema.Types.ObjectId, ref: 'SharedGoal', default: null },
  // Quarterly achievements
  achievements: [{
    quarter:        { type: String, enum: ['Q1', 'Q2', 'Q3', 'Q4'] },
    actual:         { type: Number },
    actualDate:     { type: Date },          // for timeline UoM
    progressStatus: { type: String, enum: ['not_started', 'on_track', 'completed'] },
    progressScore:  { type: Number },        // computed on save
    loggedAt:       { type: Date, default: Date.now },
  }],
  managerComment: { type: String },          // returned reason
}, { timestamps: true });
```

### GoalSheet Schema
```js
// Represents the full set of goals for an employee in a cycle
const goalSheetSchema = new mongoose.Schema({
  employeeId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  cycleId:        { type: mongoose.Schema.Types.ObjectId, ref: 'Cycle', required: true },
  managerId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  submittedAt:    { type: Date },
  approvedAt:     { type: Date },
  sheetStatus:    { type: String, enum: ['draft', 'submitted', 'approved', 'returned'], default: 'draft' },
  totalWeightage: { type: Number, default: 0 }, // must equal 100 on submit
}, { timestamps: true });
```

### Cycle Schema
```js
const cycleSchema = new mongoose.Schema({
  year:            { type: Number, required: true },
  name:            { type: String },           // e.g. "FY 2024-25"
  goalSettingOpen: { type: Date },             // 1st May
  goalSettingClose:{ type: Date },
  quarters: [{
    name:   { type: String },                  // Q1, Q2, Q3, Q4
    opens:  { type: Date },
    closes: { type: Date },
  }],
  isActive:        { type: Boolean, default: true },
});
```

### AuditLog Schema
```js
const auditLogSchema = new mongoose.Schema({
  goalId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Goal' },
  actorId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  actorRole: { type: String },
  action:    { type: String },                 // e.g. 'GOAL_EDITED_POST_LOCK'
  fieldChanged: { type: String },
  oldValue:  { type: mongoose.Schema.Types.Mixed },
  newValue:  { type: mongoose.Schema.Types.Mixed },
  reason:    { type: String },
  timestamp: { type: Date, default: Date.now },
});
```

### SharedGoal Schema
```js
// BRD: Only primaryOwner logs achievement. Syncs automatically to all linked recipient goals.
const sharedGoalSchema = new mongoose.Schema({
  pushedBy:       { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  cycleId:        { type: mongoose.Schema.Types.ObjectId, ref: 'Cycle' },
  thrustArea:     { type: String, required: true },
  title:          { type: String, required: true },
  description:    { type: String },
  uom:            { type: String },
  target:         { type: Number },
  primaryOwnerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  recipients:     [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  // Achievements logged by primaryOwner only — recipients read from here
  achievements:  [{
    quarter:       { type: String, enum: ['Q1','Q2','Q3','Q4'] },
    actual:        { type: Number },
    actualDate:    { type: Date },
    progressScore: { type: Number },
  }],
  pushedAt:       { type: Date, default: Date.now },
});
// Controller: when primaryOwner logs achievement -> writes to SharedGoal.achievements
// All recipient Goal docs have isShared=true, sharedFrom=<sharedGoalId> -> achievements pulled from SharedGoal
```

---

## 6. Backend Architecture — API Routes

### Auth Routes (`/api/auth`)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/login` | Public | Returns JWT + user info |
| POST | `/logout` | Auth | Invalidate session |
| GET | `/me` | Auth | Get current user |

### Goal Routes (`/api/goals`)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/my` | Employee | Get own goal sheet |
| POST | `/` | Employee | Create a goal |
| PUT | `/:id` | Employee | Edit goal (pre-submit only) |
| DELETE | `/:id` | Employee | Delete goal (pre-submit) |
| POST | `/submit` | Employee | Submit goal sheet for approval |
| GET | `/team` | Manager | Get all team members' goals |
| PUT | `/:id/approve` | Manager | Approve goal sheet |
| PUT | `/:id/return` | Manager | Return with comment |
| PUT | `/:id/inline-edit` | Manager | Edit target/weightage during approval |
| POST | `/shared/push` | Admin/Manager | Push shared goal to employees |
| PUT | `/:id/unlock` | Admin | Unlock a locked goal |

### Check-in Routes (`/api/checkins`)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/:goalId` | Employee | Log quarterly achievement |
| GET | `/team/:quarter` | Manager | View team's check-in data |
| POST | `/:goalId/comment` | Manager | Add check-in comment |
| GET | `/history/:goalId` | Auth | All check-in history for a goal |

### Report Routes (`/api/reports`)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/achievement` | Manager/Admin | Planned vs Actual for all |
| GET | `/completion` | Manager/Admin | Check-in completion rates |
| GET | `/export` | Manager/Admin | Download CSV/Excel |
| GET | `/audit` | Admin | Audit trail log |

### Admin Routes (`/api/admin`)
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/cycles` | Admin | Create/configure cycle |
| PUT | `/cycles/:id` | Admin | Update cycle windows |
| GET | `/users` | Admin | List all users |
| POST | `/users` | Admin | Create user |
| PUT | `/users/:id` | Admin | Update user / role |
| GET | `/escalations` | Admin | View escalation log |

---

## 7. Frontend Components — Detailed Breakdown

### 7.1 Layout Components

#### `Sidebar.jsx`
- **Dark indigo background** (`bg-sidebar`) — contrast against light content area
- Role-aware navigation links (different items for employee/manager/admin)
- Active route highlight with `motion.div` slide indicator
- Collapsible on mobile (hamburger trigger)
- Bottom section: user avatar + name + role badge + logout

#### `Header.jsx`
- Breadcrumb path (e.g., `My Goals > Q2 Check-in`)
- Current cycle indicator + active quarter badge (e.g., `Q2 Window Open`)
- Notification bell icon (badge count for pending approvals/reminders)
- Global search (future enhancement placeholder)

#### `PageWrapper.jsx`
- Wraps every page in `<AnimatePresence>` + `<motion.div>` for smooth transitions
- Slight fade + upward slide on route change

---

### 7.2 Goal Components

#### `GoalForm.jsx`
- Full form for creating/editing a goal
- **Fields:** Thrust Area (dropdown), Title, Description, UoM (4 options with icons), Target, Target Date (conditional on timeline UoM), Weightage
- **WeightageBar** inline — shows remaining budget visually (e.g., "Used: 70% / Remaining: 30%")
- UoM selector shows a description card on selection (e.g., "Higher is better — e.g., Sales Revenue")
- Real-time validation with `react-hook-form` + `zod`
- Disabled fields if `isShared === true` (title, target read-only)

```jsx
// UoM Options with descriptions
const UOM_OPTIONS = [
  { value: 'numeric_min', label: 'Numeric (Higher = Better)',
    icon: '📈', example: 'Sales Revenue, Leads Closed' },
  { value: 'numeric_max', label: 'Numeric (Lower = Better)',
    icon: '📉', example: 'TAT, Cost Per Unit' },
  { value: 'timeline',    label: 'Timeline (Date-based)',
    icon: '📅', example: 'Project Delivery, Compliance Deadline' },
  { value: 'zero',        label: 'Zero-based (Zero = Success)',
    icon: '🎯', example: 'Safety Incidents, Critical Defects' },
];
```

#### `WeightageValidator.jsx`
- Live indicator strip below the goal list
- Shows total assigned weightage as a colored bar
  - < 100%: amber "X% remaining"
  - = 100%: green "✓ Ready to submit"
  - > 100%: red "Exceeds 100% — adjust goals"
- Animated transitions as values change (framer motion width animation)

```jsx
// WeightageBar visual indicator
<motion.div
  className={`h-2 rounded-full ${
    total === 100 ? 'bg-success' : total > 100 ? 'bg-danger' : 'bg-warning'
  }`}
  animate={{ width: `${Math.min(total, 100)}%` }}
  transition={{ type: 'spring', stiffness: 300 }}
/>
```

#### `GoalCard.jsx`
- Compact card per goal in the goal sheet list
- Shows: Thrust Area badge, Title, UoM icon, Target, Weightage pill, Status badge
- Hover: slight elevation shadow + actions (edit/delete if draft, view if locked)
- `isShared` shows a "🔗 Shared Goal" tag
- Progress score ring (if check-in exists for current quarter)

#### `GoalSheet.jsx`
- Full employee goal sheet view
- Header: employee name, cycle, sheet status, submit button
- Staggered list of `GoalCard` components
- Sticky `WeightageValidator` at bottom
- Lock state: all inputs disabled, lock icon shown, audit trail link visible

#### `AchievementInput.jsx`
- Per-goal input for logging quarterly actual achievement
- UoM-aware: shows number input for numeric/%, date picker for timeline, toggle for zero
- Displays formula preview ("Score = Achievement ÷ Target")
- Auto-computes and shows progress score inline after input

---

### 7.3 Dashboard Components

#### `StatCard.jsx`
- Animated counter (GSAP) for key metrics
- Examples: "Goals Submitted", "Pending Approvals", "Completion Rate %"
- Icon + label + value + optional trend badge (↑ vs last quarter)

#### `CompletionHeatmap.jsx` (Bonus)
- Grid of employees × quarters showing check-in status
- Color: Gray = not done, Amber = in progress, Green = complete
- Built with Recharts or pure CSS grid
- Tooltip on hover shows employee name + details

#### `QuarterTimeline.jsx`
- Visual horizontal timeline of the current cycle
- Shows all 5 windows (Goal Setting, Q1–Q4)
- Highlights active window with a pulsing indicator (CSS animation)
- Past windows shown as completed (checkmark), future as upcoming

```jsx
const TIMELINE_WINDOWS = [
  { key: 'goal_setting', label: 'Goal Setting', month: 'May',    icon: '📝' },
  { key: 'Q1',           label: 'Q1 Check-in',  month: 'July',   icon: '📊' },
  { key: 'Q2',           label: 'Q2 Check-in',  month: 'October',icon: '📊' },
  { key: 'Q3',           label: 'Q3 Check-in',  month: 'January',icon: '📊' },
  { key: 'Q4',           label: 'Q4 / Annual',  month: 'March',  icon: '🏆' },
];
```

---

### 7.4 Manager Components

#### `ApprovalQueue.jsx`
- Table of submitted goal sheets awaiting approval
- Per row: Employee name, department, # of goals, submitted date, actions
- Expand row to preview goals inline (accordion with Framer Motion)
- Inline editing of target/weightage on expand (turns cells into inputs)
- Approve / Return buttons with confirmation modal

#### `CheckInModule.jsx`
- Card grid per team member showing quarterly progress
- Each card: photo/avatar, name, goal count, average progress score, status badges per goal
- Click to expand full Planned vs Actual table for that employee
- Comment input (rich textarea) for manager's check-in note
- Filter by quarter + status

---

### 7.5 Admin Components

#### `CycleManager.jsx`
- Create/edit annual cycle with date pickers per window
- Active cycle toggle (only one active at a time)
- Preview of cycle timeline before saving

#### `AuditLog.jsx`
- Infinite-scroll table of all changes post-lock
- Columns: Timestamp, Actor, Role, Action, Goal, Field, Old → New, Reason
- Filter by date range, actor, action type
- Monospace font for old/new values

#### `GoalUnlocker.jsx`
- Search employee → view their locked goal sheet
- Select goal → enter reason for unlock → confirm
- Auto-creates audit log entry

#### `SharedGoalPush.jsx`
- Select thrust area, define title + target + UoM
- Multi-select employees (searchable list with checkboxes)
- Preview before push — shows how it will appear on each employee's sheet
- Recipients can only change weightage (enforced on backend)

---

## 8. Role-Based Flows

### Employee Flow
```
Login → EmployeeDashboard → MyGoals
  → [Goal Setting Window Open]
     → CreateGoal (form) → GoalSheet (list) → Submit Sheet
  → [Goal Locked — Awaiting Approval]
     → View locked sheet, await notification
  → [Check-in Window Open — e.g., Q1: July]
     → QuarterlyUpdate → per-goal AchievementInput → Submit
  → View progress history
```

### Manager Flow
```
Login → ManagerDashboard → ApprovalQueue
  → View submitted sheets → inline edit if needed → Approve / Return
  → TeamGoals → monitor all team goals (read-only after approval)
  → CheckInModule → view planned vs actual per team member per quarter
     → Add check-in comment → Save
```

### Admin Flow
```
Login → AdminDashboard → CycleConfig → create/edit cycles + windows
  → OrgManagement → create users, assign managers, set departments
  → SharedGoalPush → push departmental KPIs to employee groups
  → Reports → achievement report + completion dashboard → Export CSV/Excel
  → AuditLogs → review all post-lock changes
  → GoalUnlocker → unlock specific goals with reason
```

---

## 9. Core Logic — Validations & Scoring

### Frontend Validation (Zod + React Hook Form)
```js
// utils/goalValidation.js
import { z } from 'zod';

export const goalSchema = z.object({
  thrustArea:  z.string().min(1, 'Select a thrust area'),
  title:       z.string().min(3).max(200),
  description: z.string().max(500).optional(),
  uom:         z.enum(['numeric_min', 'numeric_max', 'timeline', 'zero']),
  target:      z.number().positive().optional(),
  targetDate:  z.date().optional(),
  weightage:   z.number().min(10, 'Min 10%').max(100, 'Max 100%'),
});

// Sheet-level validation on submit
export const validateSheet = (goals) => {
  if (goals.length > 8)    throw new Error('Max 8 goals per employee');
  if (goals.length === 0)  throw new Error('At least 1 goal required');
  const total = goals.reduce((sum, g) => sum + g.weightage, 0);
  if (total !== 100)       throw new Error(`Total weightage must be 100% (currently ${total}%)`);
};
```

### Progress Score Calculation
```js
// utils/progressScore.js
export const computeScore = ({ uom, target, actual, targetDate, actualDate }) => {
  switch (uom) {
    case 'numeric_min':  // Higher is better
      return target > 0 ? Math.min((actual / target) * 100, 100) : 0;

    case 'numeric_max':  // Lower is better
      return actual > 0 ? Math.min((target / actual) * 100, 100) : 100;

    case 'timeline':     // Date-based
      if (!actualDate) return 0;
      const onTime = new Date(actualDate) <= new Date(targetDate);
      return onTime ? 100 : Math.max(0, 100 - daysDiff(actualDate, targetDate) * 5);

    case 'zero':         // Zero = Success
      return actual === 0 ? 100 : 0;

    default:
      return 0;
  }
};
```

### Check-in Window Guard (Frontend + Backend)
```js
// utils/checkInWindow.js
export const getActiveWindow = (cycle) => {
  const now = new Date();
  if (isInRange(now, cycle.goalSettingOpen, cycle.goalSettingClose))
    return 'goal_setting';
  for (const q of cycle.quarters) {
    if (isInRange(now, q.opens, q.closes)) return q.name; // Q1/Q2/Q3/Q4
  }
  return null; // no active window
};
```

---

## 10. Good-to-Have Features (Bonus)

### 10.1 Email Notifications (Nodemailer)
- **Trigger events:** Goal submitted, Approved, Returned, Check-in reminder
- **Template:** HTML email with GoalFlow branding, deep-link button to portal
- **Implementation:** `notification.service.js` called from controllers post-action

```js
// Key email triggers
await notificationService.send({
  to: manager.email,
  subject: `${employee.name} submitted their goals for review`,
  template: 'goal_submitted',
  data: { employeeName, goalCount, link: `${BASE_URL}/manager/approvals` }
});
```

### 10.2 Escalation Module (node-cron)
```js
// jobs/cronJobs.js
cron.schedule('0 9 * * *', async () => {           // 9am daily
  const cycle = await Cycle.findOne({ isActive: true });
  if (!cycle) return;

  // Check: Employee hasn't submitted goals N days after window open
  const deadlineToSubmit = addDays(cycle.goalSettingOpen, ESCALATION_DAYS.submit);
  if (isPast(deadlineToSubmit)) {
    const notSubmitted = await findEmployeesWithDraftSheets(cycle._id);
    for (const emp of notSubmitted) {
      await sendEscalationEmail(emp, 'submit_reminder');
      await createEscalationLog(emp._id, 'GOAL_NOT_SUBMITTED');
    }
  }

  // Check: Manager hasn't approved N days after submission
  const pendingApprovals = await findSheetsSubmittedNDaysAgo(cycle._id, ESCALATION_DAYS.approve);
  for (const sheet of pendingApprovals) {
    await sendEscalationEmail(sheet.managerId, 'approval_reminder');
  }
});
```

### 10.3 Analytics Module
- **QoQChart.jsx** — Line chart (Recharts) comparing achievement scores across Q1→Q4 per employee/team
- **ThrustAreaChart.jsx** — Pie/Donut chart of goal distribution by thrust area
- **ManagerEffectivenessTable.jsx** — Table ranking managers by check-in completion rate
- **OrgHeatmap** — CSS grid showing completion rate across all employees by quarter

---

## 11. Unique Differentiators

These features make GoalFlow stand out from a basic CRUD implementation:

### 11.1 🤖 AI Goal Suggestions
- "Smart Suggest" button in GoalForm calls the Groq API (model: `llama-3.1-8b-instant` — free tier)
- Based on: Employee's department + thrust area selection → suggests 2-3 goal titles
- Non-blocking: appears as suggestion cards the user can accept/modify
- **Prompt:** `"Suggest 3 professional goal titles for a ${department} employee focused on ${thrustArea}. Keep them measurable and actionable."`

**Groq Integration Code (goal.service.js or a separate groq.service.js)**
```js
// services/groq.service.js
import axios from 'axios';

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

export const suggestGoals = async ({ department, thrustArea }) => {
  const response = await axios.post(
    GROQ_API_URL,
    {
      model: 'llama-3.1-8b-instant',
      messages: [
        {
          role: 'system',
          content: 'You are an HR goal-setting assistant. Respond only with a JSON array of 3 goal title strings. No explanation, no markdown, just the raw JSON array.'
        },
        {
          role: 'user',
          content: `Suggest 3 professional, measurable, and actionable goal titles for a ${department} department employee focused on the thrust area: "${thrustArea}". Return only a JSON array like: ["Goal 1", "Goal 2", "Goal 3"]`
        }
      ],
      temperature: 0.7,
      max_tokens: 200,
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
    }
  );

  const raw = response.data.choices[0].message.content.trim();
  return JSON.parse(raw); // returns string[]
};
```

**Frontend usage in GoalForm.jsx**
```jsx
const [suggestions, setSuggestions] = useState([]);
const [loadingSuggest, setLoadingSuggest] = useState(false);

const handleSuggest = async () => {
  setLoadingSuggest(true);
  try {
    const { data } = await api.post('/goals/suggest', { department: user.department, thrustArea });
    setSuggestions(data.suggestions); // string[]
  } catch { toast.error('Could not fetch suggestions'); }
  finally { setLoadingSuggest(false); }
};

// Render as clickable chips below the Title input
{suggestions.map((s, i) => (
  <motion.button key={i} type="button"
    initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
    transition={{ delay: i * 0.08 }}
    onClick={() => setValue('title', s)}
    className="text-xs px-3 py-1 rounded-full border border-primary text-primary hover:bg-primary-light transition-colors">
    {s}
  </motion.button>
))}
```


### 11.2 🎯 Goal Health Score
- Computed per goal based on: progress score + days remaining + trend from last quarter
- Color-coded badge: Healthy (green) / At Risk (amber) / Critical (red)
- Visible on manager's team view — instant visibility into goal health

### 11.3 ⚖️ Smart Weightage Auto-Balance
- When adding a new goal, offer "Auto-balance" button
- Evenly distributes remaining weightage across all goals
- Animated transition of weightage values (framer motion number interpolation)

### 11.4 🎉 Celebration Animations
- `react-confetti` burst when Manager approves a goal sheet
- Toast notification: "🎉 Your goals have been approved!"
- Subtle lottie-style checkmark animation on goal submission

### 11.5 📤 Beautiful PDF Export
- In addition to CSV/Excel, generate a formatted HTML-to-PDF report
- Shows employee name, goals table, quarterly achievements, progress scores
- Uses `window.print()` with a print-optimized CSS stylesheet

### 11.6 🔔 In-App Notification Center
- Bell icon in header with real-time badge count
- Notification types: Approval needed, Goal approved, Check-in window opened, Escalation
- Notifications stored in MongoDB, marked read on click
- Polling every 60s (or WebSocket for real-time — optional)

### 11.7 🌙 Dark Mode
- Toggle in header (saved to localStorage + Zustand)
- All CSS variables have dark mode overrides
- Sidebar remains dark — only content area switches

### 11.8 📋 Goal Templates
- Admin can create re-usable goal templates for common roles
- Employees can pick a template to pre-fill their goal form
- Reduces setup time for common goals

---

## 12. Submission Deliverables Roadmap

> ⚡ **2-Day Sprint Plan** — AI-assisted build. Each block = one AI prompt session. Do not move to the next block until the current one runs without errors.

---

### 📅 DAY 1 — Core Backend + All 3 Role Flows

**Block 1 · Morning (2–3 hrs) — Project Setup + Auth**
- [ ] Init monorepo locally: `mkdir goalflow && cd goalflow && mkdir client server`
- [ ] `cd server` → `npm init -y` → install all backend deps in one shot
- [ ] `cd client` → `npm create vite@latest . -- --template react` → install frontend deps
- [ ] Connect MongoDB Atlas (get connection string, paste in `.env`)
- [ ] Build User model + JWT auth (login, /me endpoint)
- [ ] Seed 3 users: admin / manager / employee (run `node scripts/seed.js` once)
- [ ] Test login returns correct role in JWT payload

**Block 2 · Late Morning (2 hrs) — Layout Shell + Routing**
- [ ] Build Sidebar + Header (role-aware nav links)
- [ ] Set up React Router with ProtectedRoute + RoleRedirect
- [ ] Build Login page (form → API call → store token in Zustand → redirect by role)
- [ ] PageWrapper with Framer Motion (1 component, wrap all pages)
- [ ] Verify all 3 logins land on correct dashboards

**Block 3 · Afternoon (3 hrs) — Employee Flow (Full)**
- [ ] Goal model + GoalSheet model
- [ ] APIs: create goal, edit goal, delete goal, submit sheet
- [ ] Backend validation: max 8 goals, min 10% weightage, total = 100% on submit
- [ ] GoalForm.jsx (all fields: thrust area, title, UoM selector, target, weightage)
- [ ] WeightageValidator.jsx (live animated bar)
- [ ] GoalCard.jsx (draft state — editable, locked state — read-only)
- [ ] GoalSheet page (list of cards + submit button)
- [ ] Test: create 3 goals, try submitting at 90% (should fail), at 100% (should pass)

**Block 4 · Evening (2–3 hrs) — Manager Flow (Full)**
- [ ] API: get team submissions, inline edit target/weightage, approve, return with comment
- [ ] Goal lock on approve (set `isLocked: true` on all goals in sheet)
- [ ] ApprovalQueue page (table with expandable rows, inline edit, approve/return buttons)
- [ ] CheckInModule page (planned vs actual table per team member)
- [ ] Check-in API: log achievement, compute progress score, add manager comment
- [ ] AchievementInput component (UoM-aware input)
- [ ] Test: approve a sheet → verify employee can't edit → log Q1 achievement

**Block 5 · Night (2 hrs) — Admin Flow (Core)**
- [ ] CycleManager page + API (create cycle, set window dates)
- [ ] OrgManagement page (list users, create user, assign manager)
- [ ] SharedGoalPush: API + UI (push KPI to multiple employees, primaryOwnerId logic)
- [ ] GoalUnlocker: search employee → unlock goal → audit log entry auto-created
- [ ] Test: push shared goal → verify title/target locked for recipient, weightage editable

---

### 📅 DAY 2 — Reports + Polish + Bonus + Deploy

**Block 6 · Morning (2–3 hrs) — Reports + Audit**
- [ ] AuditLog middleware (fires on any goal edit when `isLocked: true`)
- [ ] AuditLog page (table: who, what, when, old→new)
- [ ] Achievement Report API + page (Planned Target vs Actual per employee)
- [ ] Completion Dashboard (who completed check-ins per quarter)
- [ ] CSV/Excel export (`xlsx` library — one button, downloads file)

**Block 7 · Late Morning (2 hrs) — Animations + UX Polish**
- [ ] GSAP counter animations on all StatCards (dashboard numbers count up on mount)
- [ ] GSAP progress ring on GoalCard (circular SVG fills on load)
- [ ] Framer Motion stagger on GoalSheet list (cards slide in one by one)
- [ ] react-confetti on goal sheet approval (employee side)
- [ ] react-hot-toast on every action (success green, error red, info blue)
- [ ] QuarterTimeline component on all dashboards (shows active window with pulse)
- [ ] Empty states on all pages (no goals yet, no team members, etc.)

**Block 8 · Afternoon (2 hrs) — Bonus Features (pick in order)**
- [ ] Groq AI Goal Suggestions (`llama-3.1-8b-instant` — add GROQ_API_KEY to .env)
- [ ] Email notifications via Nodemailer (goal submitted, approved, returned)
- [ ] Escalation cron (node-cron daily at 9am — flag unsubmitted/unapproved)
- [ ] Analytics QoQ chart (Recharts line chart on Admin dashboard)
- [ ] Completion heatmap (CSS grid — employees × quarters)

**Block 9 · Late Afternoon (1.5 hrs) — Deploy**
- [ ] Push final code to GitHub
- [ ] Deploy `client/` to Vercel (connect GitHub repo, set `VITE_API_URL` env var)
- [ ] Deploy `server/` to Railway (connect GitHub repo, set all env vars)
- [ ] Set MongoDB Atlas network access → Allow from anywhere (0.0.0.0/0) for demo
- [ ] Run seed script on production DB (via Railway shell or one-time API call)
- [ ] Test live URL with all 3 logins end-to-end

**Block 10 · Evening (1 hr) — Docs + Submission**
- [ ] Generate architecture diagram (Eraser.io — use Prompt 4 from Section 14)
- [ ] Write README.md (use Prompt 3 from Section 14 — AI generates it)
- [ ] Write `docs/demo-credentials.md`
- [ ] Final GitHub push — confirm repo is public
- [ ] Submit: live URL + GitHub link + architecture diagram + credentials

### Documents to Create

| Document | Contents | Format |
|----------|----------|--------|
| **README.md** | Project overview, setup steps, env vars, demo credentials, tech stack, features | Markdown |
| **architecture-diagram** | Frontend → Backend → DB → External services (email, cron) flow | draw.io / PNG |
| **api-documentation.md** | All endpoints, request/response schemas, auth headers | Markdown |
| **demo-credentials.md** | Login credentials for all 3 roles | Markdown |
| **er-diagram** | MongoDB collections + relationships (optional but impressive) | dbdiagram.io |

---

## 13. Architecture Diagram Guide

Your architecture diagram should show these layers clearly:

```
┌─────────────────────────────────────────┐
│              CLIENT LAYER               │
│  React + Vite + Tailwind + Framer Motion│
│  Vercel (cdn.vercel.app)                │
└──────────────┬──────────────────────────┘
               │ HTTPS REST (JSON)
               │ JWT Bearer Token
┌──────────────▼──────────────────────────┐
│             API LAYER                   │
│  Node.js + Express.js                   │
│  Railway / Render                       │
│  ┌─────────────────────────────────┐    │
│  │ Routes → Controllers → Services │    │
│  │ Auth Middleware (JWT)           │    │
│  │ Audit Middleware                │    │
│  │ node-cron (escalation jobs)     │    │
│  └─────────────────────────────────┘    │
└──────────────┬──────────────────────────┘
               │ Mongoose ODM
┌──────────────▼──────────────────────────┐
│           DATABASE LAYER                │
│  MongoDB Atlas (M0 Free Cluster)        │
│  Collections:                           │
│  users, goals, goalsheets, checkins,    │
│  auditlogs, cycles, sharedgoals,        │
│  escalations, notifications             │
└─────────────────────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│         EXTERNAL SERVICES               │
│  Nodemailer → SMTP (Gmail App Password) │
│  Groq API (llama-3.1-8b-instant) → AI Goal Suggestions │
└─────────────────────────────────────────┘
```

**Tools for diagram:** Eraser.io (AI-native, best for AI-generated architecture), Excalidraw (hand-drawn style), draw.io — use the prompt in Section 14 Prompt 3 to generate it instantly.

---

## 14. AI Prompts for Development

### Prompt 1 — Full Backend Setup
> You are an expert Node.js developer. Build a complete Express.js REST API for a Goal Setting & Tracking portal with the following specs:
>
> **Models:** User (name, email, password, role: employee/manager/admin, managerId, department), Goal (employeeId, cycleId, thrustArea, title, uom: numeric_min/numeric_max/timeline/zero, target, targetDate, weightage, status: draft/submitted/approved/returned, isLocked, isShared, achievements array), GoalSheet (employeeId, cycleId, sheetStatus, totalWeightage), Cycle (year, goalSettingOpen/Close, quarters array with opens/closes), AuditLog (goalId, actorId, action, fieldChanged, oldValue, newValue, timestamp).
>
> **Auth:** JWT with bcryptjs. Role middleware: requireRole('employee'|'manager'|'admin').
>
> **Key validations on goal sheet submit:** max 8 goals, min 10% per goal, total weightage must equal 100%.
>
> **Progress score formulas:**
> - numeric_min: (actual / target) * 100
> - numeric_max: (target / actual) * 100
> - timeline: 100 if completed on/before targetDate else penalize by days overdue
> - zero: actual === 0 ? 100 : 0
>
> **Audit middleware:** After isLocked is true, any edit to a goal must create an AuditLog entry automatically.
>
> Include full controller logic for: createGoal, submitSheet, approveSheet (locks all goals), returnSheet, logAchievement, addCheckInComment, exportAchievementReport (xlsx), adminUnlockGoal.
>
> Use mongoose with MongoDB Atlas. Add helmet, cors, morgan. Return consistent JSON: `{ success, data, message }`.

---

### Prompt 2 — React Frontend Core
> You are an expert React developer. Build the following pages and components for a Goal Setting & Tracking portal using React 18, Tailwind CSS, Framer Motion, and Zustand.
>
> **Design:** Light theme, indigo primary (#4F46E5), dark sidebar (#1E1B4B), Plus Jakarta Sans font. Minimal, clean, data-focused aesthetic.
>
> **Build these:**
>
> 1. **GoalForm.jsx** — Form with: Thrust Area dropdown, Title, Description, UoM selector (4 options with descriptions), Target (conditional), Target Date (conditional on timeline), Weightage input. Use react-hook-form + zod validation.
>
> 2. **WeightageValidator.jsx** — Shows a colored animated bar representing total weightage of all goals. Green at 100%, amber below, red above. Updates live as goals are added/edited.
>
> 3. **GoalCard.jsx** — Card displaying: thrust area badge, title, UoM icon, target, weightage pill, status badge (draft/submitted/approved/returned). Locked state shows lock icon, disables edit buttons.
>
> 4. **ApprovalQueue.jsx** (Manager) — Table of submitted goal sheets with expandable rows showing all goals. Each goal row has inline-editable target and weightage fields. Approve and Return buttons with modal confirmation.
>
> 5. **PageWrapper.jsx** — Framer Motion AnimatePresence wrapper for route transitions (fade + y-shift).
>
> Use axios for API calls. Store auth token + user in Zustand. All loading states must show a spinner. Use react-hot-toast for success/error notifications.

---

### Prompt 3 — Architecture Diagram + Documentation
> Create a detailed architecture diagram description and README.md for a web application called GoalFlow.
>
> **Tech Stack:** React + Vite (Vercel) frontend, Node.js + Express (Railway) backend, MongoDB Atlas database.
>
> **The diagram should include:**
> - Client layer (React/Vite, hosted on Vercel)
> - API layer (Express routes, auth middleware, audit middleware, cron jobs)
> - Database layer (MongoDB Atlas, list these collections: users, goals, goalsheets, checkins, auditlogs, cycles, sharedgoals)
> - External services layer (SMTP via Nodemailer, Groq API for AI suggestions)
> - Arrows showing: HTTPS REST requests from client to API, Mongoose ODM from API to DB, SMTP and API calls from API to external services
>
> **README.md should include:**
> - Project name + tagline
> - Problem solved (replaces spreadsheet/email-based goal tracking)
> - Features (role-based: Employee, Manager, Admin flows)
> - Tech stack table
> - Local setup instructions (git clone, npm install, .env setup, npm run dev)
> - Environment variables list (MONGODB_URI, JWT_SECRET, SMTP_USER, SMTP_PASS, GROQ_API_KEY, CLIENT_URL)
> - Demo credentials table (3 rows: admin/manager/employee with email/password)
> - Deployment info (Vercel + Railway links)
>
> Format as clean Markdown with badges, emojis for sections, and a features table.


---

### Prompt 4 — Architecture Diagram (for Eraser.io / AI Diagram Tools)

> Use this prompt on **Eraser.io** (eraser.io → New Diagram → AI Generate) or any AI diagramming tool.

```
Create a clean, professional software architecture diagram for a web application called GoalFlow.

Layout: Left-to-right flow with 4 horizontal layers stacked vertically.

Layer 1 — CLIENT (light blue background):
  Box: "React 18 + Vite"
  Sub-items: Tailwind CSS, Framer Motion, GSAP, Zustand, React Hook Form
  Deployed on: Vercel CDN

Layer 2 — API SERVER (light purple background):
  Box: "Node.js + Express.js"
  Deployed on: Railway
  Internal modules (show as smaller boxes inside):
    - Auth Middleware (JWT Verify)
    - Role Middleware (Employee / Manager / Admin)
    - Audit Middleware (post-lock change logger)
    - Goal Controller
    - CheckIn Controller
    - Report Controller
    - Admin Controller
    - node-cron (Escalation Jobs — runs daily at 9am)

Layer 3 — DATABASE (light green background):
  Box: "MongoDB Atlas (M0 Free Cluster)"
  Collections (show as cylinders or rounded boxes):
    users | goals | goalsheets | checkins | auditlogs | cycles | sharedgoals | escalations

Layer 4 — EXTERNAL SERVICES (light orange background):
  Box 1: "Nodemailer → Gmail SMTP" (Email notifications)
  Box 2: "Groq API → llama-3.1-8b-instant" (AI Goal Suggestions)

Arrows:
  Client → API Server: "HTTPS REST / JSON" + "JWT Bearer Token" (solid arrow)
  API Server → MongoDB Atlas: "Mongoose ODM" (solid arrow)
  API Server → Nodemailer: "Email Triggers (goal submit, approve, escalation)" (dashed arrow)
  API Server → Groq API: "Goal Suggestion Request" (dashed arrow)
  node-cron → API Server: "Scheduled triggers (daily)" (looping arrow back)

Style: Clean, minimal, dark text on light-colored layer backgrounds. Use icons where possible (React logo, MongoDB leaf, Node.js hexagon). Title at top: "GoalFlow — Architecture Diagram".
```

---

## 15. Evaluation Criteria Checklist

### ✅ Functionality of the Portal
- [ ] Employee can create, edit, delete goals (pre-submit)
- [ ] Weightage validation: 100% total, min 10%, max 8 goals enforced on submit
- [ ] Manager can view, inline-edit, approve/return goal sheets
- [ ] Goal is locked after approval — no employee edits
- [ ] Employee can log quarterly achievement (within active window only)
- [ ] Manager can add check-in comment
- [ ] All 3 personas have complete end-to-end journeys

### ✅ Adherence to BRD
- [ ] All 4 UoM types implemented with correct progress score formulas
- [ ] Shared Goals: title+target locked, weightage editable, achievement syncs from primary owner
- [ ] Quarterly check-in windows enforced (API blocks submissions outside window)
- [ ] Cycle schedule: Goal Setting (May), Q1 (July), Q2 (October), Q3 (January), Q4 (March/April)
- [ ] Manager inline editing during approval only
- [ ] Admin can unlock goals with audit log

### ✅ User Friendliness
- [ ] Animations on every state transition (Framer Motion)
- [ ] Helpful error messages (not generic)
- [ ] WeightageBar shows live feedback as user adds goals
- [ ] UoM selector explains what each option means
- [ ] Status badges color-coded consistently
- [ ] Responsive layout (works on tablet + desktop)
- [ ] Empty states with helpful prompts ("No goals yet — start by adding one")

### ✅ Bug-Free
- [ ] Form validation catches all edge cases before API call
- [ ] Backend validation is independent of frontend (double validation)
- [ ] Concurrent edits handled (mongoose `timestamps` + version key)
- [ ] API returns clear error codes + messages

### ✅ Good-to-Have (Bonus Points)
- [ ] Email notifications on key events
- [ ] Escalation module with cron jobs
- [ ] Analytics: QoQ charts, completion heatmap
- [ ] AI goal suggestions

### ✅ Cost Optimisation
- [ ] Frontend on Vercel (free tier — no cost)
- [ ] Backend on Railway/Render (free tier)
- [ ] MongoDB Atlas M0 (free tier — 512MB, sufficient for demo)
- [ ] AI suggestions use Groq free tier (`llama-3.1-8b-instant` — not OpenAI paid)
- [ ] No unnecessary API calls (debounce search, cache user session in Zustand)
- [ ] React Query for caching API responses (optional upgrade for score)

---

## 🚀 Local Setup + GitHub Push

### Step 1 — Create project locally
```bash
mkdir goalflow && cd goalflow

# Backend
mkdir server && cd server
npm init -y
npm install express mongoose bcryptjs jsonwebtoken dotenv cors helmet morgan \
  express-validator node-cron nodemailer xlsx axios
npm install -D nodemon
cd ..

# Frontend
npm create vite@latest client -- --template react
cd client
npm install tailwindcss @tailwindcss/vite framer-motion gsap \
  react-router-dom zustand react-hook-form zod axios \
  recharts react-hot-toast lucide-react react-confetti date-fns
npx tailwindcss init -p
cd ..
```

### Step 2 — Create .env files
```bash
# server/.env
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/goalflow
JWT_SECRET=your_super_secret_key_here
PORT=5000
CLIENT_URL=http://localhost:5173
SMTP_USER=your_gmail@gmail.com
SMTP_PASS=your_gmail_app_password
GROQ_API_KEY=your_groq_api_key

# client/.env
VITE_API_URL=http://localhost:5000/api
```

### Step 3 — Run locally
```bash
# Terminal 1 — Backend
cd server && npm run dev        # nodemon server.js → :5000

# Terminal 2 — Frontend
cd client && npm run dev        # Vite → :5173

# Terminal 3 — Seed demo data (run once)
cd server && node scripts/seed.js
```

### Step 4 — Create GitHub repo + push
```bash
# Inside goalflow/ root
git init
git add .
git commit -m "feat: initial project setup — GoalFlow AtomQuest Hackathon"

# Go to github.com → New Repository → name: goalflow → Public → Create (no README)
# Then run:
git remote add origin https://github.com/vinnu112p/goalflow.git
git branch -M main
git push -u origin main
```

### Step 5 — .gitignore (create in root before first push)
```
node_modules/
.env
dist/
.DS_Store
*.log
```

### Demo Credentials (after seed)
| Role | Email | Password |
|------|-------|----------|
| Admin/HR | admin@goalflow.com | Admin@123 |
| Manager | manager@goalflow.com | Manager@123 |
| Employee | employee@goalflow.com | Employee@123 |

---

*Built for AtomQuest Hackathon 1.0 — GoalFlow © 2025*
