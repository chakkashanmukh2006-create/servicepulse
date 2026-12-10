# ServicePulse — API & Microservice Health Monitor

ServicePulse is a lightweight full-stack **MERN** observability tool that helps engineering teams monitor API endpoints and microservices, execute live timeout-safe HTTP health checks, measure latency, and inspect historical uptime logs.

---

## Problem Statement
Small engineering teams and solo developers often rely on heavy monitoring suites or manual `curl` checks to verify whether staging/production APIs are reachable, fast, and returning expected HTTP status codes. **ServicePulse** solves this with a clean, self-hosted dashboard to register endpoints, run on-demand health checks, classify `UP` / `DEGRADED` / `DOWN` states, and audit check history.

---

## Features & Workflows
- **Endpoint Management (CRUD):** Add, edit, search, filter by health status (`UP`, `DEGRADED`, `DOWN`, `PENDING`), and delete monitored endpoints.
- **Live Health Check Engine:** Executes real HTTP `GET`/`HEAD` requests from the Express backend with `AbortController` timeouts and high-resolution latency measurement.
- **Automatic Status Classification:**
  - `UP`: Matches expected HTTP status code with latency ≤ 1500 ms.
  - `DEGRADED`: Matches expected HTTP status code with latency > 1500 ms.
  - `DOWN`: Unexpected status code, timeout (`AbortError`), or network failure.
- **Check History & Uptime %:** Stores per-check `CheckLog` records in MongoDB and computes recent uptime percentage across the latest 20 checks.
- **Validation & Centralized Error Handling:** Validates URLs (`http://`/`https://`), status codes, and timeouts with `zod`; handles Mongoose `CastError` and validation errors cleanly.

---

## Tech Stack
- **Frontend:** React 18, Vite, Lucide Icons, Custom CSS
- **Backend:** Node.js, Express.js, Zod
- **Database:** MongoDB & Mongoose
- **Testing:** Node Test Runner (`node:test`) & Supertest

---

## Application Architecture

```text
React Dashboard (client/)
   │  fetch / JSON
   ▼
Express REST API (server/src/app.js)
   ├── /api/health
   ├── /api/services (CRUD + ?status=&search= filtering)
   ├── /api/services/:id/check  ──► healthChecker.js (fetch + AbortController)
   └── /api/services/:id/logs   ──► MongoDB (Service + CheckLog)
```

```text
servicepulse/
├── client/
│   ├── src/
│   │   ├── api/servicesApi.js
│   │   ├── components/
│   │   │   ├── SummaryCards.jsx
│   │   │   ├── ServiceList.jsx
│   │   │   ├── ServiceFormModal.jsx
│   │   │   └── HistoryModal.jsx
│   │   ├── App.jsx
│   │   └── index.css
│   └── .env.example
├── server/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/serviceController.js
│   │   ├── middleware/errorHandler.js
│   │   ├── models/
│   │   │   ├── Service.js
│   │   │   └── CheckLog.js
│   │   ├── routes/serviceRoutes.js
│   │   ├── services/healthChecker.js
│   │   ├── validators/serviceValidator.js
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/services.test.js
│   └── .env.example
└── README.md
```

---

## Setup & Installation

### Prerequisites
- Node.js 20+ (tested on Node 22)
- MongoDB Atlas connection string (or local MongoDB instance)

### 1. Backend Setup
```bash
cd server
cp .env.example .env
# Edit server/.env and set MONGO_URI
npm install
npm run dev
```
The API server starts on `http://localhost:5001`.

### 2. Frontend Setup
```bash
cd client
cp .env.example .env
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### 3. Run Tests
```bash
cd server
npm test
```

---

## Screenshots & Demo
- **Live Demo:** `[TODO: Add Vercel/Render URL if deployed, or remove this bullet]`
- **Demo Video:** `[TODO: Add 60–90s Loom / Drive video link]`

`[TODO: Add screenshots saved in docs/screenshots/]`

---

## AI Development Experience (Code0)
During development in VS Code, I used the **Code0 (`frigga.code0`)** extension across the following activities and independently verified every change:

1. **Input Validation Middleware (`server/src/validators/serviceValidator.js`)**
   - *How Code0 helped:* `[TODO: Describe what Code0 generated for Zod validation]`
   - *Independent verification:* `[TODO: Describe testing invalid URLs like ftp://..., negative timeouts, and partial PATCH updates]`
   - *Outcome:* `[TODO: Summarize final working validation behavior]`

2. **Timeout-Safe Health Checker (`server/src/services/healthChecker.js`)**
   - *How Code0 helped:* `[TODO: Describe how Code0 assisted with fetch + AbortController + latency calculation]`
   - *Independent verification:* `[TODO: Describe testing https://httpbin.org/delay/5 with 2000ms timeout, /status/500, and /status/200]`
   - *Outcome:* `[TODO: Summarize clean timeout handling and status classification]`

3. **Frontend Status & History UI (`client/src/components/ServiceList.jsx`, `HistoryModal.jsx`)**
   - *How Code0 helped:* `[TODO: Describe UI refinements assisted by Code0]`
   - *Independent verification:* `[TODO: Describe testing loading states, error banner when backend is stopped, and uptime % calculation]`
   - *Outcome:* `[TODO: Summarize UI responsiveness and usability]`

4. **Automated API & Unit Tests (`server/tests/services.test.js`)**
   - *How Code0 helped:* `[TODO: Describe test cases drafted with Code0]`
   - *Independent verification:* `[TODO: Describe running npm test, checking mocked fetch edge cases, and verifying CastError 400 handling]`
   - *Outcome:* `[TODO: State exact test count passing via npm test]`

---

## Known Limitations
- **Single-Workspace Scope:** Authentication and multi-tenant RBAC are not included in this MVP to keep the monitoring workflow focused.
- **On-Demand Checks:** Health checks are triggered manually (`Run Check` / `Check All`) rather than via a background distributed worker/cron scheduler.
- **Network Reachability:** Endpoints hosted on `localhost` can only be checked when running ServicePulse locally, not from a cloud-deployed backend.
