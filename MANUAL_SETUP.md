# 🔧 GoalFlow — Manual Setup Guide

Complete step-by-step guide to run GoalFlow locally from scratch.

---

## Prerequisites

| Tool | Version | Check |
|------|---------|-------|
| Node.js | 20 LTS | `node -v` → v20.x |
| npm | 10+ | `npm -v` → 10.x |
| Git | any | `git --version` |

Download Node.js 20 LTS from https://nodejs.org if not installed.

---

## STEP 1 — Clone / open the project

If you received the project as a zip, extract it. The folder structure must be:

```
goalflow/
├── client/
├── server/
├── docs/
├── README.md
└── MANUAL_SETUP.md
```

---

## STEP 2 — MongoDB Atlas (free database)

1. Go to https://cloud.mongodb.com → Sign up free
2. Create a new **Project** → **Build a Database** → choose **M0 Free** tier
3. Pick any cloud provider (AWS recommended) → click **Create**
4. **Database Access** tab → **Add Database User**
   - Username: `goalflow`
   - Password: click **Autogenerate** → **copy the password**
   - Role: `Atlas admin` → **Add User**
5. **Network Access** tab → **Add IP Address** → **Allow Access from Anywhere** (`0.0.0.0/0`) → **Confirm**
6. **Database** tab → **Connect** → **Drivers** → copy the connection string

   It looks like:
   ```
   mongodb+srv://goalflow:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

   Edit it to:
   - Replace `<password>` with your actual password
   - Add `goalflow` as the database name before `?`:
   ```
   mongodb+srv://goalflow:YOURPASSWORD@cluster0.xxxxx.mongodb.net/goalflow?retryWrites=true&w=majority
   ```

---

## STEP 3 — Create server/.env

Create a new file at `goalflow/server/.env` (not `.env.example` — a new file named `.env`):

```env
MONGODB_URI=mongodb+srv://goalflow:YOURPASSWORD@cluster0.xxxxx.mongodb.net/goalflow?retryWrites=true&w=majority
JWT_SECRET=goalflow_super_secret_key_change_this_in_production_2025_abc123xyz
PORT=5000
CLIENT_URL=http://localhost:5173
SMTP_USER=your_gmail@gmail.com
SMTP_PASS=your_gmail_app_password
GROQ_API_KEY=your_groq_api_key
```

**Required fields** (app won't start without these):
- `MONGODB_URI` — your Atlas connection string from Step 2
- `JWT_SECRET` — any random string, minimum 32 characters
- `CLIENT_URL` — must be `http://localhost:5173` for local dev

**Optional fields** (app works fine without these):
- `SMTP_USER` / `SMTP_PASS` — email notifications (silently skipped if missing)
- `GROQ_API_KEY` — AI goal suggestions (shows error toast if missing, everything else works)

---

## STEP 4 — Create client/.env

Create a new file at `goalflow/client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## STEP 5 — Install dependencies

Open **two separate terminals** in the `goalflow/` folder.

**Terminal 1 — Backend:**
```bash
cd server
npm install
```

**Terminal 2 — Frontend:**
```bash
cd client
npm install
```

Wait for both to finish before continuing.

---

## STEP 6 — Seed demo data

In **Terminal 1** (server directory), run:
```bash
npm run seed
```

Expected output:
```
Connected to MongoDB
✅ Seed complete!
─────────────────────────────────────
Demo Credentials:
  Admin:    admin@goalflow.com    / Admin@123
  Manager:  manager@goalflow.com  / Manager@123
  Employee: employee@goalflow.com / Employee@123
─────────────────────────────────────
Cycle: FY 2025-26 (Active)
```

If you see `MongoServerError: bad auth` → your password in MONGODB_URI is wrong. Re-check Step 2.

---

## STEP 7 — Start the servers

**Terminal 1 — Backend (keep running):**
```bash
cd server
npm run dev
```

Expected output:
```
✅ MongoDB connected: cluster0.xxxxx.mongodb.net
🚀 GoalFlow server running on port 5000
⏰ Cron jobs scheduled
```

**Terminal 2 — Frontend (keep running):**
```bash
cd client
npm run dev
```

Expected output:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
```

---

## STEP 8 — Open the app

Open **http://localhost:5173** in your browser.

You should see the GoalFlow login page.

---

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin / HR | admin@goalflow.com | Admin@123 |
| Manager | manager@goalflow.com | Manager@123 |
| Employee | employee@goalflow.com | Employee@123 |
| Employee 2 | employee2@goalflow.com | Employee@123 |

Click the role buttons on the login page to auto-fill credentials.

---

## STEP 9 — Verify everything works

1. Login as **Employee** → Dashboard loads with cycle timeline ✓
2. Go to **My Goals** → click **Add Goal** → form opens ✓
3. Add 2–3 goals with total weightage = 100% → **Submit for Approval** button appears ✓
4. Logout → Login as **Manager** → **Approval Queue** shows the submitted sheet ✓
5. Expand the sheet → click **Approve** → confetti fires ✓
6. Logout → Login as **Admin** → all admin pages accessible ✓
7. Admin → **Goal Unlocker** → select employee → unlock a goal ✓

---

## Optional: Gmail App Password (email notifications)

1. Go to your Google Account → **Security**
2. Enable **2-Step Verification** (required for app passwords)
3. Search **App passwords** → create one → App: Mail, Device: Other → name it "GoalFlow"
4. Copy the 16-character password
5. Set in `server/.env`:
   ```
   SMTP_USER=your_gmail@gmail.com
   SMTP_PASS=abcd efgh ijkl mnop
   ```

If skipped, the app logs `[Email skipped — no SMTP config]` and continues normally.

---

## Optional: Groq API Key (AI goal suggestions)

1. Go to https://console.groq.com → Sign up free (no credit card)
2. **API Keys** → **Create API Key** → copy it
3. Set in `server/.env`:
   ```
   GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxx
   ```

The free tier uses `llama-3.1-8b-instant`. If skipped, the ✨ Suggest button shows an error toast but everything else works.

---

## Troubleshooting

| Problem | Cause | Fix |
|---------|-------|-----|
| `MongoServerError: bad auth` | Wrong password in MONGODB_URI | Re-check Atlas password, no special chars unescaped |
| `MongooseServerSelectionError` | IP not whitelisted | Atlas → Network Access → add `0.0.0.0/0` |
| `Cannot find module` | Dependencies not installed | Run `npm install` in the correct directory |
| CORS error in browser console | CLIENT_URL mismatch | Ensure `CLIENT_URL=http://localhost:5173` in `server/.env` |
| Login returns 401 | Seed not run | Run `npm run seed` in `server/` directory |
| Blank page / white screen | Frontend env missing | Ensure `client/.env` exists with `VITE_API_URL` |
| Port 5000 already in use | Another process on 5000 | Change `PORT=5001` in `server/.env` AND `VITE_API_URL=http://localhost:5001/api` in `client/.env` |
| `npm run seed` fails | DB not reachable | Check MONGODB_URI is correct and Atlas IP is whitelisted |
| AI suggestions fail | No GROQ_API_KEY | Add key or ignore — feature is optional |
| Emails not sending | No SMTP config | Add Gmail app password or ignore — feature is optional |
| Goals not submitting | Weightage ≠ 100% | All goals must total exactly 100% weightage |
| Approval Queue empty | No submitted sheets | Employee must submit goals first |

---

## Environment Variables — Quick Reference

### server/.env

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `MONGODB_URI` | ✅ Yes | — | MongoDB Atlas connection string |
| `JWT_SECRET` | ✅ Yes | — | Random string, 32+ characters |
| `PORT` | No | 5000 | Server port |
| `CLIENT_URL` | ✅ Yes | http://localhost:5173 | Frontend URL for CORS |
| `SMTP_USER` | No | — | Gmail address |
| `SMTP_PASS` | No | — | Gmail app password (16 chars) |
| `GROQ_API_KEY` | No | — | Groq API key for AI suggestions |

### client/.env

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `VITE_API_URL` | ✅ Yes | — | Backend API base URL |

---

## Deployment (optional)

### Frontend → Vercel
1. Push repo to GitHub (public)
2. vercel.com → **New Project** → import repo
3. Framework: **Vite**, Root directory: `client`
4. Environment variable: `VITE_API_URL` = `https://your-railway-url.railway.app/api`
5. Deploy

### Backend → Railway
1. railway.app → **New Project** → **Deploy from GitHub**
2. Select repo → Root directory: `server`
3. Add all env vars from `server/.env`
4. Start command: `npm start`
5. Deploy → copy the public URL

### After deploying:
- Update `VITE_API_URL` in Vercel to point to Railway URL
- Update `CLIENT_URL` in Railway to point to Vercel URL
- Run seed on production: Railway → **Shell** → `node scripts/seed.js`
- Atlas → **Network Access** → ensure `0.0.0.0/0` is allowed
