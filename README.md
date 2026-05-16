# 🎯 GoalFlow

> **Goal Setting & Tracking Portal** — AtomQuest Hackathon 1.0

[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://react.dev)
[![Node.js](https://img.shields.io/badge/Node.js-20-339933?logo=node.js)](https://nodejs.org)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb)](https://mongodb.com/atlas)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-06B6D4?logo=tailwindcss)](https://tailwindcss.com)

GoalFlow replaces spreadsheets, emails, and offline review cycles with a clean, animated, role-aware web application for the full goal lifecycle: **creation → approval → quarterly check-ins → reporting**.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🔐 Role-based access | Employee, Manager, Admin/HR — each with a tailored flow |
| 🎯 Goal management | Create up to 8 goals per cycle, 4 UoM types, live weightage validation |
| ✅ Approval workflow | Manager inline-edits, approves or returns with comment |
| 🔒 Goal locking | Goals auto-lock on approval; Admin can unlock with audit trail |
| 📊 Quarterly check-ins | Window-enforced achievement logging with auto progress score |
| 🤖 AI suggestions | Groq LLM suggests goal titles based on department + thrust area |
| 📈 Analytics | QoQ charts, thrust area distribution, completion heatmap |
| 📤 Export | One-click Excel/CSV report download |
| 🔔 Email notifications | Goal submitted, approved, returned, check-in reminders |
| ⏰ Escalation cron | Daily job flags unsubmitted/unapproved goals |
| 🎉 Animations | Framer Motion page transitions, GSAP counters & progress rings |

---

## 🛠 Tech Stack

### Frontend
| Tool | Version | Purpose |
|------|---------|---------|
| React | 18.x | UI Framework |
| Vite | 5.x | Build tool |
| Tailwind CSS | 3.x | Styling |
| Framer Motion | 11.x | Animations |
| GSAP | 3.x | Counter & ring animations |
| Zustand | 4.x | State management |
| React Hook Form + Zod | 7.x / 3.x | Forms & validation |
| Recharts | 2.x | Charts |
| React Router DOM | 6.x | Routing |

### Backend
| Tool | Version | Purpose |
|------|---------|---------|
| Node.js | 20.x | Runtime |
| Express.js | 4.x | REST API |
| MongoDB Atlas | — | Database |
| Mongoose | 8.x | ODM |
| JWT + bcryptjs | — | Auth |
| node-cron | 3.x | Scheduled jobs |
| nodemailer | 6.x | Email |
| xlsx | 0.18.x | Excel export |

---

## 🚀 Local Setup

### Prerequisites
- Node.js 20+
- npm 10+
- MongoDB Atlas account (free M0 tier)

### 1. Clone & install

```bash
git clone https://github.com/YOUR_USERNAME/goalflow.git
cd goalflow

# Install backend deps
cd server && npm install

# Install frontend deps
cd ../client && npm install
```

### 2. Configure environment variables

```bash
# server/.env  (copy from .env.example)
MONGODB_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/goalflow
JWT_SECRET=your_super_secret_jwt_key_min_32_chars
PORT=5000
CLIENT_URL=http://localhost:5173
SMTP_USER=your_gmail@gmail.com
SMTP_PASS=your_gmail_app_password
GROQ_API_KEY=your_groq_api_key

# client/.env  (copy from .env.example)
VITE_API_URL=http://localhost:5000/api
```

### 3. Seed demo data

```bash
cd server && npm run seed
```

### 4. Run locally

```bash
# Terminal 1 — Backend (port 5000)
cd server && npm run dev

# Terminal 2 — Frontend (port 5173)
cd client && npm run dev
```

Open **http://localhost:5173**

---

## 🔑 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin / HR | admin@goalflow.com | Admin@123 |
| Manager | manager@goalflow.com | Manager@123 |
| Employee | employee@goalflow.com | Employee@123 |

---

## 🌐 Deployment

| Service | Purpose | URL |
|---------|---------|-----|
| Vercel | Frontend | `https://goalflow.vercel.app` |
| Railway | Backend | `https://goalflow-api.railway.app` |
| MongoDB Atlas | Database | M0 Free Cluster |

### Deploy Frontend (Vercel)
1. Push repo to GitHub
2. Import project on vercel.com
3. Set `VITE_API_URL=https://your-railway-url.railway.app/api`
4. Deploy

### Deploy Backend (Railway)
1. New project → Deploy from GitHub
2. Set all env vars from `server/.env`
3. Set start command: `npm start`

---

## 📁 Project Structure

```
goalflow/
├── client/          # React + Vite frontend
│   └── src/
│       ├── components/   # UI, layout, goals, dashboard, analytics
│       ├── pages/        # employee/, manager/, admin/, auth/, shared/
│       ├── hooks/        # useGoals, useAuth, useWeightage, useCheckInWindow
│       ├── store/        # Zustand: authStore, goalStore, uiStore
│       ├── services/     # API service layer
│       ├── utils/        # progressScore, checkInWindow, constants
│       └── router/       # ProtectedRoute, RoleRedirect
├── server/          # Node.js + Express backend
│   └── src/
│       ├── models/       # Mongoose schemas
│       ├── controllers/  # Business logic
│       ├── routes/       # Express routers
│       ├── middleware/   # auth, role, audit
│       ├── services/     # goal, notification, export, groq
│       └── jobs/         # node-cron escalation jobs
├── docs/            # API docs, demo credentials
└── README.md
```

---

## 📐 Architecture

```
┌─────────────────────────────────┐
│  CLIENT — React + Vite (Vercel) │
└──────────────┬──────────────────┘
               │ HTTPS REST / JWT
┌──────────────▼──────────────────┐
│  API — Node.js + Express        │
│  (Railway)                      │
│  Auth · Goal · CheckIn ·        │
│  Report · Admin · Cron Jobs     │
└──────────────┬──────────────────┘
               │ Mongoose ODM
┌──────────────▼──────────────────┐
│  MongoDB Atlas (M0 Free)        │
│  users · goals · goalsheets ·   │
│  checkins · auditlogs · cycles  │
└──────────────┬──────────────────┘
               │
┌──────────────▼──────────────────┐
│  External Services              │
│  Nodemailer (Gmail SMTP)        │
│  Groq API (llama-3.1-8b)        │
└─────────────────────────────────┘
```

---

*Built for AtomQuest Hackathon 1.0 — GoalFlow © 2025*
