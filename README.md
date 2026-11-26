# Support Ticket Application

A full-stack support ticket management app built with **React**, **Node.js/Express**, and **PostgreSQL** (via Prisma ORM).

---

## Tech Stack

| Layer    | Technology                                        |
| -------- | ------------------------------------------------- |
| Frontend | React 19, TypeScript, Tailwind CSS 4, Axios, Vite |
| Backend  | Node.js, Express 4, TypeScript                    |
| ORM      | Prisma 5                                          |
| Database | PostgreSQL                                        |
| Testing  | Vitest + Supertest                                |

---

## Project Structure

```
ticket-application/
├── client/                          # React + Vite frontend
│   └── src/
│       ├── api/ticketApi.ts         # Axios client with interceptors (all HTTP calls centralised here)
│       ├── components/
│       │   ├── ui/                  # Dumb, reusable: Badge, Button, Spinner, EmptyState
│       │   ├── tickets/             # Feature components: Form, List, Card, FilterBar
│       │   └── layout/Header.tsx
│       ├── hooks/useTickets.ts      # All ticket state + actions (custom hook)
│       ├── types/ticket.ts          # Shared TypeScript types
│       └── utils/formatDate.ts
│
├── server/                          # Express backend
│   ├── prisma/schema.prisma         # Database schema + indexes
│   ├── src/
│   │   ├── config/env.ts            # Typed environment variables
│   │   ├── lib/prisma.ts            # Singleton PrismaClient
│   │   ├── routes/ticket.routes.ts  # URL → controller mapping
│   │   ├── controllers/             # Parse req, call service, send res
│   │   ├── services/                # Business logic + Prisma queries
│   │   ├── middleware/              # validate.ts, errorHandler.ts
│   │   ├── types/ticket.types.ts
│   │   └── index.ts                 # Express app entry point
│   └── tests/ticket.test.ts         # Integration tests
│
└── README.md
```

---

## Prerequisites

- **Node.js** 20+
- **PostgreSQL** running locally (or a hosted connection string)

---

## Running Locally

### 1. Install dependencies

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 2. Configure environment

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/tickets_db"
PORT=3001
NODE_ENV=development
```

### 3. Set up the database

```bash
cd server

# Apply migrations (creates the tickets table + indexes)
npm run db:migrate
# When prompted, give the migration a name, e.g. "init"

# Generate the Prisma client (TypeScript types)
npm run db:generate
```

### 4. Start the application

```bash
# Terminal 1 — backend (auto-restarts on save)
cd server && npm run dev

# Terminal 2 — frontend
cd client && npm run dev
```

App is at **http://localhost:5173** · API at **http://localhost:3001**

---

## Database Schema

Defined in `server/prisma/schema.prisma`. The equivalent SQL is:

```sql
CREATE TYPE "Priority" AS ENUM ('Low', 'Medium', 'High');
CREATE TYPE "Status"   AS ENUM ('Open', 'Closed');

CREATE TABLE tickets (
  id         SERIAL       PRIMARY KEY,
  title      VARCHAR(255) NOT NULL,
  priority   "Priority"   NOT NULL,
  status     "Status"     NOT NULL DEFAULT 'Open',
  created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Index 1: main list query — filter by status, newest first
CREATE INDEX idx_tickets_status_created  ON tickets (status, created_at DESC);

-- Index 2: analytics query — open count per priority
CREATE INDEX idx_tickets_priority_status ON tickets (priority, status);
```

Prisma enforces enum values at the ORM layer; PostgreSQL enforces them at the DB layer — invalid priority/status values cannot be stored.

---

## API Reference

| Method   | Path                     | Description                                    |
| -------- | ------------------------ | ---------------------------------------------- |
| `GET`    | `/api/tickets`           | List tickets (optional `?status=Open\|Closed`) |
| `POST`   | `/api/tickets`           | Create ticket `{ title, priority }`            |
| `PATCH`  | `/api/tickets/:id/close` | Mark a ticket as Closed                        |
| `DELETE` | `/api/tickets/:id`       | Delete a ticket                                |
| `GET`    | `/api/tickets/stats`     | Open ticket count per priority                 |

### SQL: open tickets per priority (Requirement 6)

```sql
SELECT priority, COUNT(*)::int AS open_count
FROM tickets
WHERE status = 'Open'
GROUP BY priority
ORDER BY CASE priority
  WHEN 'High'   THEN 1
  WHEN 'Medium' THEN 2
  ELSE               3
END;
```

This query is executed via `GET /api/tickets/stats` using Prisma's `$queryRaw`.

---

## Running Tests

```bash
cd server
npm test
```

Tests run against your configured `DATABASE_URL` database (data is cleared between tests in `beforeEach`).

For a dedicated test database:

```bash
# Create server/.env.test
echo 'DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/tickets_test_db"' > .env.test

# Apply schema to the test DB
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/tickets_test_db" npx prisma db push

npm test
```

### Test coverage

| #   | Test                             | What it verifies |
| --- | -------------------------------- | ---------------- |
| 1   | Missing title → 400              | Validation       |
| 2   | Empty title → 400                | Validation       |
| 3   | Whitespace-only title → 400      | Edge case        |
| 4   | Invalid priority → 400           | Validation       |
| 5   | Missing priority → 400           | Validation       |
| 6   | Valid POST → 201 + correct shape | Create           |
| 7   | Title is trimmed                 | Create edge case |
| 8   | GET all → 3 tickets              | List             |
| 9   | GET `?status=Open` → 2 tickets   | Filtering        |
| 10  | GET `?status=Closed` → 1 ticket  | Filtering        |
| 11  | PATCH close → status=Closed      | Status update    |
| 12  | PATCH unknown id → 404           | Not found        |
| 13  | PATCH non-integer id → 400       | Bad input        |

---

## Design Notes

### Frontend

React 19 + TypeScript with a **feature-first folder structure**:

- **`api/ticketApi.ts`** — all HTTP calls live here. Swapping `fetch` for `axios` (with interceptors for auth headers) requires changing only this file.
- **`components/ui/`** — purely presentational primitives (Badge, Button, Spinner, EmptyState). No data-fetching, no business logic.
- **`components/tickets/`** — feature-specific components that compose the UI primitives.
- **`hooks/useTickets`** — single source of truth for ticket state. Components receive data and callbacks as props; they never call the API directly.

No Redux was introduced — the app manages a single resource with a single hook. This is the correct tradeoff for this scope.

### Backend

Strict layered architecture — each layer has one responsibility:

| Layer         | File                   | Responsibility                                                           |
| ------------- | ---------------------- | ------------------------------------------------------------------------ |
| Route         | `ticket.routes.ts`     | URL mapping, attach middleware                                           |
| Controller    | `ticket.controller.ts` | Parse `req`, call service, send `res` — zero logic                       |
| Service       | `ticket.service.ts`    | Business logic + Prisma queries                                          |
| Middleware    | `validate.ts`          | Input validation — rejects bad requests before they reach the controller |
| Error handler | `errorHandler.ts`      | Catches unhandled errors, returns `{ error }` JSON                       |

Validation is intentionally manual (no Zod/Joi) to keep the dependency footprint small and demonstrate explicit knowledge of the rules.

---

## How I Would Add Authentication

1. Add a `users` table (email, hashed password via `bcrypt`)
2. Add `userId` FK column to the `Ticket` model
3. Issue JWTs on login via `jsonwebtoken`
4. Add `authMiddleware` that verifies the token and attaches `req.user`
5. All service queries gain `where: { userId: req.user.id }` — users can never read or modify each other's tickets
6. On the frontend, `api/ticketApi.ts` gains an Axios instance with:
   - **Request interceptor**: reads token from `localStorage` → appends `Authorization: Bearer <token>`
   - **Response interceptor**: catches 401 → clears token → redirects to login
7. If the token or user object is needed globally (e.g., in the Header), add a `useAuth` context or introduce RTK with an `authSlice` at that point

---

## Database Indexes (Scaling Considerations)

| Index                       | Query it optimises                                      |
| --------------------------- | ------------------------------------------------------- |
| `(status, created_at DESC)` | Main list query: filter by status, ordered newest first |
| `(priority, status)`        | Analytics: `GROUP BY priority WHERE status='Open'`      |

As the dataset and user count grow:

- Add `userId` to the composite index: `(userId, status, created_at DESC)` — eliminates full-table scans per user
- Consider a **partial index** `WHERE status = 'Open'` for the most common query (active tickets are always a small fraction of the total)
- Consider a **covering index** that includes `title` if the list query ever selects only a subset of columns

---

## Testing Approach & AI Code Review

- **Backend**: Vitest + Supertest integration tests against a real PostgreSQL database — not mocks. This catches real SQL/ORM issues.
- Each test resets the database with `beforeEach(() => prisma.ticket.deleteMany())` for full isolation.
- **AI-generated code review**: Every function was reviewed line-by-line before merging. We actively used AI tools to scaffold boilerplate, generate repetitive CRUD handlers, and draft edge cases. We thoroughly inspected the generated code to fix subtle issues (e.g., whitespace-only titles, enum bounds, non-integer IDs, and proper typing across client and server), refined the folder structure to follow clean-code separation, and tested the queries against a live PostgreSQL 17 database.

---

## Trade-offs & Unfinished Parts

| Area             | Decision / Trade-off                                                         |
| ---------------- | ---------------------------------------------------------------------------- |
| Auth             | Not implemented — described in detail above                                  |
| Pagination       | No `?page=` — acceptable at this scale; would add `skip`/`take` with Prisma  |
| Frontend tests   | Manual only — would add Vitest + React Testing Library for the hook and form |
| Error boundaries | Not added — would wrap `<main>` in a React Error Boundary in production      |
| Rate limiting    | Not added — would add `express-rate-limit` in production                     |
