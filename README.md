# GoalFlow

Live app: https://goal-flows.vercel.app

GoalFlow is a role-based goal management and performance tracking platform. It helps organizations replace spreadsheets, scattered email threads, and manual review loops with one system for goal planning, approvals, quarterly check-ins, analytics, and reporting.

## What Problem It Solves

Goal setting often breaks down when ownership, approvals, reminders, and review history are spread across multiple tools. GoalFlow centralizes that process so teams can:

- define measurable goals for each cycle,
- review and approve goals with managers,
- record quarterly progress,
- track blockers and comments,
- analyze performance across employees and cycles,
- generate reports and certificates from the same source of truth.

## Core Features

| Area | What it does |
|------|--------------|
| Authentication | Secure sign-in with employee, manager, and admin roles |
| Goal creation | Add up to 8 goals per cycle with weightage validation and UoM support |
| Approval flow | Managers can approve, return, unlock, or triage goals quickly |
| Quarterly check-ins | Employees log achievements during time-based check-in windows |
| Prediction | Goal cards show projected progress from logged achievements |
| Version history | Goal changes are stored as snapshots for review and comparison |
| Comments | Threaded discussion keeps feedback attached to each goal |
| Blockers | Employees can flag blocked progress during check-ins |
| Clone last cycle | Employees can reuse approved goals from the previous cycle |
| Analytics | Dashboard charts and reports show team and cycle performance |
| Certificates | Eligible employees can download a completion certificate |
| Exports | Reports can be downloaded as CSV or Excel |

## Tech Stack

### Frontend

| Technology | Purpose |
|------------|---------|
| React 18 | UI framework |
| Vite | Build tooling and dev server |
| Tailwind CSS | Styling |
| Framer Motion | UI animations |
| Zustand | State management |
| React Hook Form | Form handling |
| Zod | Validation |
| Recharts | Analytics charts |
| React Router | Routing |

### Backend

| Technology | Purpose |
|------------|---------|
| Node.js | Server runtime |
| Express.js | REST API |
| MongoDB Atlas | Database |
| Mongoose | Data modeling |
| JWT | Authentication |
| bcryptjs | Password hashing |
| node-cron | Scheduled jobs |
| nodemailer | Email notifications |
| xlsx | Spreadsheet export |
| Groq API | AI goal suggestions |

## Live Link

| Environment | URL |
|-------------|-----|
| Production | https://goal-flows.vercel.app |

## Demo Details

The seeded database includes multiple accounts so you can test the full application flow without manual setup.

| Role | Email | Password | Use Case |
|------|-------|----------|----------|
| Admin | admin@goalflow.com | Admin@123 | Full access to admin screens, users, cycles, and reports |
| Manager | manager@goalflow.com | Manager@123 | Approval queue, team review, quick triage |
| Employee 1 | employee@goalflow.com | Employee@123 | Goal setting, editing, comments, returned goal revision |
| Employee 2 | employee2@goalflow.com | Employee@123 | Locked goals, quarterly progress, certificate, streak badge |
| Employee 3 | employee3@goalflow.com | Employee@123 | Clone goals from the previous cycle |
| Employee 4 | employee4@goalflow.com | Employee@123 | Submitted goals for triage and approval testing |

## Folder Structure

```text
goalflow/
├── client/
│   └── src/
│       ├── components/     # UI components, dashboard cards, goal widgets, analytics
│       ├── hooks/          # Data and window state hooks
│       ├── pages/          # Employee, manager, admin, auth pages
│       ├── router/         # Route definitions and guards
│       ├── services/       # API clients and request wrappers
│       ├── store/          # Zustand stores
│       ├── styles/         # Global styles and component styles
│       └── utils/          # Scoring, constants, parsing helpers
├── server/
│   └── src/
│       ├── config/         # Database and app constants
│       ├── controllers/    # Request handlers
│       ├── jobs/           # Scheduled background jobs
│       ├── middleware/     # Auth, role, audit, rate limiting
│       ├── models/         # Mongoose schemas
│       ├── routes/         # Express routes
│       └── services/       # Notifications, exports, AI, goal logic
├── docs/                   # API docs, demo credentials, test guide
└── README.md
```

## How It Works

1. An employee creates goals for the active cycle.
2. The manager reviews the goals and can approve, return, or unlock them.
3. Once goals are approved, employees log quarterly achievements.
4. The system calculates progress and stores the check-in history.
5. Managers and admins review performance in dashboards and reports.
6. Eligible employees can download a completion certificate.

## Local Setup

### Prerequisites

- Node.js 20 or newer
- npm 10 or newer
- MongoDB Atlas connection string

### Install Dependencies

```bash
git clone https://github.com/YOUR_USERNAME/goalflow.git
cd goalflow
cd server && npm install
cd ../client && npm install
```

### Environment Variables

Create `server/.env`:

```bash
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/goalflow
JWT_SECRET=your_super_secret_jwt_key_min_32_chars
PORT=5000
CLIENT_URL=http://localhost:5173
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_password
GROQ_API_KEY=your_groq_api_key
```

Create `client/.env`:

```bash
VITE_API_URL=http://localhost:5000/api
```

### Seed Demo Data

```bash
cd server
npm run seed
```

### Run the Application

```bash
# backend
cd server
npm run dev

# frontend
cd client
npm run dev
```

Open `http://localhost:5173` in your browser.

## Live Setup Notes

- The frontend expects `VITE_API_URL` to point to the deployed backend.
- The backend requires `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `SMTP_USER`, `SMTP_PASS`, and `GROQ_API_KEY`.
- Demo data is stored in MongoDB and can be reseeded using `server/scripts/seed.js`.

## API and Supporting Docs

- [API documentation](docs/api-documentation.md)
- [Demo credentials](docs/demo-credentials.md)
- [Feature test guide](docs/feature-test-guide.md)

## License

GoalFlow is part of the AtomQuest project workspace.

