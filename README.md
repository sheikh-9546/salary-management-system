# Salary Management System

A full-stack web application for HR managers to manage employee salary data at scale (10,000+ employees). Replaces Excel-based workflows with a modern web interface featuring CRUD operations, search/filter, analytics dashboard, bulk updates, and CSV export.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js, Express.js |
| Database | SQLite (better-sqlite3) |
| Frontend | React 18, Vite, Tailwind CSS |
| Charts | Recharts |
| Testing | Jest, Supertest |
| AI Tools | Cursor + Claude AI |

## Quick Start

### Prerequisites
- Node.js 18+
- npm

### 1. Backend Setup

```bash
cd backend
npm install
npm run seed        # Seeds 10,000 employees (~5 seconds)
npm start           # Starts API on http://localhost:3001
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev         # Starts UI on http://localhost:5173
```

Open http://localhost:5173 in your browser.

### 3. Run Tests

```bash
cd backend
npm test
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/employees` | List employees (paginated, filterable) |
| GET | `/api/employees/:id` | Get single employee |
| POST | `/api/employees` | Create employee |
| PUT | `/api/employees/:id` | Update employee |
| DELETE | `/api/employees/:id` | Delete employee |
| GET | `/api/employees/search?q=` | Search by name/email |
| GET | `/api/employees/export` | Export CSV |
| POST | `/api/employees/bulk-update` | Bulk salary update |
| GET | `/api/analytics` | Salary statistics |
| GET | `/api/departments` | List departments |
| GET | `/api/countries` | List countries |

### Query Parameters (GET /api/employees)

- `page` — Page number (default: 1)
- `limit` — Records per page (default: 20)
- `country` — Filter by country
- `department` — Filter by department
- `role` — Filter by role
- `status` — Filter by status (active/inactive)
- `search` — Search by name or email

## Features

- **Employee List** — Paginated table with 10,000+ records
- **Search & Filter** — By name, email, country, department, role, status
- **CRUD Operations** — Add, edit, delete employees with validation
- **Analytics Dashboard** — Salary by country/department, top earners, charts
- **Bulk Salary Update** — Apply percentage changes to filtered groups
- **CSV Export** — Download filtered employee data
- **Unit Tests** — 20+ tests covering all API endpoints

## Project Structure

```
├── REQUIREMENTS.md      # Requirements document
├── ARCHITECTURE.md      # Architecture diagram & API docs
├── TRADEOFFS.md         # Design decisions
├── AI_PROMPTS.md        # AI prompts used
├── README.md
├── backend/
│   ├── server.js
│   ├── seed.js
│   ├── db/database.js
│   ├── models/employee.js
│   ├── routes/
│   └── tests/
└── frontend/
    └── src/
        ├── pages/
        ├── components/
        └── services/
```

## Documentation

- [REQUIREMENTS.md](./REQUIREMENTS.md) — Project requirements
- [ARCHITECTURE.md](./ARCHITECTURE.md) — System architecture
- [TRADEOFFS.md](./TRADEOFFS.md) — Design trade-offs
- [AI_PROMPTS.md](./AI_PROMPTS.md) — AI assistance log
