# GoalFlow API Documentation

Base URL: `http://localhost:5000/api`

All protected routes require: `Authorization: Bearer <token>`

All responses follow: `{ success: boolean, data: any, message: string }`

---

## Auth

| Method | Endpoint        | Auth | Description              |
|--------|-----------------|------|--------------------------|
| POST   | /auth/login     | No   | Login, returns JWT token |
| GET    | /auth/me        | Yes  | Get current user         |
| POST   | /auth/logout    | Yes  | Logout                   |

**POST /auth/login**
```json
{ "email": "employee@goalflow.com", "password": "Employee@123" }
```

---

## Goals

| Method | Endpoint                  | Role              | Description                    |
|--------|---------------------------|-------------------|--------------------------------|
| GET    | /goals/my                 | employee          | Get own goals + sheet + cycle  |
| POST   | /goals                    | employee          | Create a goal                  |
| PUT    | /goals/:id                | employee          | Edit goal (pre-submit only)    |
| DELETE | /goals/:id                | employee          | Delete goal (pre-submit only)  |
| POST   | /goals/submit             | employee          | Submit sheet for approval      |
| POST   | /goals/suggest            | employee          | AI goal title suggestions      |
| GET    | /goals/team               | manager, admin    | Get all team goal sheets       |
| PUT    | /goals/:id/approve        | manager, admin    | Approve a goal sheet           |
| PUT    | /goals/:id/return         | manager, admin    | Return sheet with comment      |
| PUT    | /goals/:id/inline-edit    | manager, admin    | Edit target/weightage          |
| PUT    | /goals/:id/unlock         | admin             | Unlock a locked goal           |

---

## Check-ins

| Method | Endpoint                      | Role           | Description                  |
|--------|-------------------------------|----------------|------------------------------|
| POST   | /checkins/:goalId             | employee       | Log quarterly achievement    |
| GET    | /checkins/team/:quarter       | manager, admin | Team check-in data           |
| POST   | /checkins/:goalId/comment     | manager, admin | Add manager comment          |
| GET    | /checkins/history/:goalId     | any auth       | Check-in history for a goal  |

---

## Reports

| Method | Endpoint              | Role           | Description              |
|--------|-----------------------|----------------|--------------------------|
| GET    | /reports/achievement  | manager, admin | Planned vs actual report |
| GET    | /reports/completion   | manager, admin | Check-in completion rate |
| GET    | /reports/export       | manager, admin | Download Excel report    |
| GET    | /reports/audit        | admin          | Audit trail log          |

---

## Admin

| Method | Endpoint                  | Role  | Description              |
|--------|---------------------------|-------|--------------------------|
| GET    | /admin/cycles             | admin | List all cycles          |
| POST   | /admin/cycles             | admin | Create cycle             |
| PUT    | /admin/cycles/:id         | admin | Update cycle             |
| GET    | /admin/users              | admin | List all users           |
| POST   | /admin/users              | admin | Create user              |
| PUT    | /admin/users/:id          | admin | Update user              |
| POST   | /admin/shared-goals       | admin | Push shared goal         |
| GET    | /admin/escalations        | admin | View escalation log      |
