# GoalFlow

A role-based OKR and goal management platform with real-time sync, AI-assisted goal writing, and full audit history.

**Live demo:** https://goal-flows.vercel.app

GoalFlow replaces the spreadsheet-and-email loop that goal setting usually turns into. Employees draft measurable goals for a cycle, managers review and approve them in one click, progress gets logged in quarterly check-in windows, and admins track the whole organization from a single console — with every action pushed live over WebSockets and written to an immutable audit log.

## Features

| Area | What it does |
|------|--------------|
| Role workspaces | Separate employee, manager, and admin experiences behind JWT auth |
| Goal creation | Up to 8 weighted goals per cycle with four unit-of-measure scoring models |
| AI goal assistant | Groq (Llama 3.1) scores drafts against SMART criteria and rewrites weak goals |
| Approval workflow | Approve, return with comments, bulk-approve, or quick-triage a whole queue |
| Real-time sync | Socket.io pushes approvals, comments, and notifications instantly — no refresh |
| Quarterly check-ins | Time-gated windows for logging achievements, with progress prediction |
| Blockers & dependencies | Flag blocked goals; blocking status cascades through dependent goals |
| Notifications | In-app notification center plus email (Nodemailer) and toast alerts |
| Analytics | Cycle-over-cycle trends, contribution heatmap, at-risk employee radar |
| Audit log | Every create, approval, unlock, and export recorded and queryable by admins |
| Templates | Reusable goal templates per department and role |
| Reports & exports | CSV / Excel exports and completion certificates |
| Theming | Full light / dark theme across the app and the product landing page |

## Tech stack

**Frontend** — React 18, Vite, Tailwind CSS, Zustand, React Hook Form + Zod, Recharts, Socket.io client, Framer Motion, GSAP.

**Backend** — Node.js, Express, MongoDB (Mongoose), Socket.io, JWT with refresh-token rotation, bcrypt, node-cron, Nodemailer, Groq API, Swagger.

## Security

- Short-lived (15 min) JWT access tokens paired with an httpOnly, sameSite-strict refresh cookie
- Helmet security headers and strict CORS pinned to the client origin
- Route-level rate limiting (stricter on auth and AI endpoints)
- Server-side input sanitization against NoSQL injection
- Manager/admin authorization checks scoped to the reporting hierarchy on every goal action
- Append-only audit log for all sensitive operations

## Project structure

```
goalflow/
├── client/
│   └── src/
│       ├── components/     # UI kit, dashboard widgets, goal cards, analytics, product page
│       ├── hooks/          # Data fetching, notifications, window state
│       ├── pages/          # Employee, manager, admin, auth, and public pages
│       ├── router/         # Routes and role guards
│       ├── services/       # Axios API clients, socket client
│       ├── store/          # Zustand stores (auth, UI, goals)
│       ├── styles/         # Design tokens and global styles
│       └── utils/          # Scoring, prediction, constants
└── server/
    ├── scripts/            # Database seeding
    └── src/
        ├── config/         # DB, env validation, Swagger
        ├── controllers/    # Request handlers
        ├── jobs/           # Scheduled reminders (node-cron)
        ├── middleware/     # Auth, roles, rate limits, sanitization, audit
        ├── models/         # Mongoose schemas
        ├── routes/         # Versioned REST routes (/api/v1)
        ├── services/       # Notifications, AI, exports, goal logic
        ├── socket/         # Socket.io server and user registry
        └── tests/          # Jest + Supertest API tests
```

## Getting started

Requires Node.js 20+ and a MongoDB connection string (Atlas free tier works).

```bash
git clone https://github.com/vinnu112p/GoalFlow.git
cd GoalFlow
cd server && npm install
cd ../client && npm install
```

Create `server/.env`:

```
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/goalflow
JWT_SECRET=<random string, 32+ chars>
JWT_REFRESH_SECRET=<random string, 32+ chars>
PORT=5000
CLIENT_URL=http://localhost:5173
SMTP_USER=<gmail address>
SMTP_PASS=<gmail app password>
GROQ_API_KEY=<groq api key>
```

Create `client/.env`:

```
VITE_API_URL=http://localhost:5000/api/v1
VITE_SOCKET_URL=http://localhost:5000
```

Seed demo data and run both apps:

```bash
cd server && npm run seed && npm run dev   # API on :5000
cd client && npm run dev                   # app on :5173
```

Interactive API documentation is served at `http://localhost:5000/api-docs` (Swagger UI).

## Demo accounts

The seed script creates accounts for every role:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@goalflow.com | Admin@123 |
| Manager | manager@goalflow.com | Manager@123 |
| Employee | employee@goalflow.com | Employee@123 |

Additional employee accounts (`employee2` – `employee4`, same password) demonstrate locked goals, cycle cloning, and the triage queue.

## Testing

```bash
cd server && npm test    # Jest + Supertest API tests
cd client && npm test    # Vitest + Testing Library component tests
```

## How a goal moves through the system

1. An employee drafts weighted goals for the active cycle; the AI assistant scores them against SMART criteria.
2. The goal sheet is submitted and appears in the manager's approval queue in real time.
3. The manager approves, returns with comments, or triages the queue in bulk.
4. During each quarterly window the employee logs achievements; scores and predictions update live.
5. Managers and admins monitor dashboards, heatmaps, and at-risk projections, and export reports.
6. Every step lands in the audit log; eligible employees can download a completion certificate at cycle end.

---

Built by Vinayak Patel as part of the AtomQuest project workspace.
