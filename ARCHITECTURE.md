# Architecture

## System Overview

```
┌─────────────────────────────────┐
│         React.js UI             │
│  Employee List | Dashboard      │
│  Add/Edit/Delete | Search       │
└──────────────┬──────────────────┘
               ↓ REST API
┌─────────────────────────────────┐
│      Node.js + Express          │
│  /employees  GET/POST/PUT/DELETE│
│  /analytics  GET                │
│  /search     GET                │
└──────────────┬──────────────────┘
               ↓
┌─────────────────────────────────┐
│            SQLite               │
│  employees table                │
└─────────────────────────────────┘
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/employees | List employees (paginated, filterable) |
| GET | /api/employees/:id | Get single employee |
| POST | /api/employees | Create employee |
| PUT | /api/employees/:id | Update employee |
| DELETE | /api/employees/:id | Delete employee |
| GET | /api/employees/search | Search employees by name/email |
| GET | /api/analytics | Salary statistics |
| GET | /api/departments | List departments |
| GET | /api/countries | List countries |
| POST | /api/employees/bulk-update | Bulk salary update |
| GET | /api/employees/export | Export CSV |

## Database Schema

```sql
CREATE TABLE employees (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        VARCHAR(100) NOT NULL,
    email       VARCHAR(100) UNIQUE NOT NULL,
    department  VARCHAR(50) NOT NULL,
    role        VARCHAR(50) NOT NULL,
    country     VARCHAR(50) NOT NULL,
    salary      DECIMAL(10,2) NOT NULL,
    currency    VARCHAR(10) NOT NULL,
    joined_date DATE NOT NULL,
    status      VARCHAR(20) DEFAULT 'active'
);
```

## Frontend Pages

1. **Employee List** — Table with pagination, search, filters, CRUD actions, export
2. **Add/Edit Employee** — Modal form with validation
3. **Analytics Dashboard** — Charts for salary by country, department averages, top earners

## Tech Stack

- **Backend:** Node.js, Express.js, better-sqlite3
- **Frontend:** React 18, Vite, Tailwind CSS, Recharts
- **Testing:** Jest, Supertest
- **Dev Tools:** Cursor + Claude AI
