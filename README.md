# ServicePulse — API & Microservice Health Monitor

ServicePulse is a lightweight full-stack **MERN** observability tool that helps engineering teams monitor API endpoints and microservices, execute live timeout-safe HTTP health checks, measure latency, and inspect historical uptime logs.

---

## Problem Statement
Small engineering teams and solo developers often rely on heavy monitoring suites or manual `curl` checks to verify whether staging/production APIs are reachable, fast, and returning expected HTTP status codes. **ServicePulse** solves this with a clean, self-hosted dashboard to register endpoints, run on-demand health checks, classify `UP` / `DEGRADED` / `DOWN` states, and audit check history.

---

## Features & Workflows
- **Endpoint Management (CRUD):** Add, edit, search, filter by health status (`UP`, `DEGRADED`, `DOWN`, `PENDING`), and delete monitored endpoints.
- **One-Click Demo Seeder:** Empty dashboard includes a **Load Demo Endpoints** button to seed 4 sample URLs (`200`, `500`, `timeout`) and run checks immediately.
- **Live & Batch Health Check Engine:** Executes real HTTP `GET`/`HEAD` requests from the Express backend (`POST /api/services/:id/check` and batch `POST /api/services/check-all`) with `AbortController` timeouts, response stream cleanup, and high-resolution latency measurement.
- **Auto-Check Polling (30s):** Optional header toggle to automatically re-check all endpoints every 30 seconds.
- **Automatic Status Classification:**
  - `UP`: Matches expected HTTP status code with latency ≤ 1500 ms.
  - `DEGRADED`: Matches expected HTTP status code with latency > 1500 ms.
  - `DOWN`: Unexpected status code, timeout (`AbortError`), or network failure.
- **Check History, Latency Bars & Uptime %:** Stores per-check `CheckLog` records in MongoDB, displays a color-coded latency bar chart, and computes recent uptime percentage across the latest 20 checks.
- **Validation & Centralized Error Handling:** Validates URLs (`http://`/`https://`), status codes, and timeouts with `zod`; handles Mongoose `CastError` and validation errors cleanly.

---

## Tech Stack
- **Frontend:** React 18, Vite, Lucide Icons, Custom CSS
- **Backend:** Node.js, Express.js, Zod
- **Database:** MongoDB & Mongoose
- **Testing:** Node Test Runner (`node:test`) & Supertest

---

## Application Architecture

```mermaid
flowchart LR
  UI["React Dashboard (Vite)"] -->|"REST / JSON"| API["Express API (/api/services)"]
  API -->|"Validate input"| ZOD["Zod Validator"]
  API -->|"Store & query"| DB["MongoDB (Service + CheckLog)"]
  API -->|"GET / HEAD + AbortController"| HC["Health Checker"]
  HC -->|"Measure latency & status"| EXT["Target APIs / Microservices"]
```

### API Endpoints
| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Backend health check |
| `GET` | `/api/services` | List services (`?status=` & `?search=`) + summary metrics |
| `POST` | `/api/services` | Create a monitored endpoint (Zod validated) |
| `PATCH` | `/api/services/:id` | Partially update an endpoint |
| `DELETE` | `/api/services/:id` | Delete an endpoint and its `CheckLog` history |
| `POST` | `/api/services/:id/check` | Run a live check for one endpoint |
| `POST` | `/api/services/check-all` | Run live checks across all saved endpoints |
| `GET` | `/api/services/:id/logs` | Fetch last 20 check logs and uptime % |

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
Automated coverage (`node --test` + `supertest`, 8 passing tests) verifies `/api/health`, `404` error handling, `zod` input validation (including partial `PATCH` behavior and invalid URL/timeout rejection), `runEndpointCheck` status/timeout/stream-cleanup classification with mocked `fetch`, `checkAllServices` batch execution, and Mongoose `CastError` `400` formatting.

---

## Screenshots & Demo
- **Demo Video (60s Walkthrough):** https://drive.google.com/file/d/1AeK4706tsVBF2PyFBlZJSe-tIIugUovR/view?usp=sharing

### Dashboard (`UP`, `DOWN`, & Timeout Statuses)
![ServicePulse Dashboard](docs/screenshots/dashboard.jpg)

### Input Validation (`400` Bad URL Rejection)
![Add Monitored Endpoint Validation](docs/screenshots/add-service.png)

### Check History & Uptime Modal
![Check History Modal](docs/screenshots/history-modal.jpg)

---

## AI Development Experience (Code0)
During development in VS Code, I used the **Code0 / CodeZero (`frigga.code0`)** extension across the following activities and independently verified every change:

1. **Input Validation Middleware (`server/src/validators/serviceValidator.js`)**
   - *How Code0 helped:* Generated the `zod` schema for `name`, `url` (`http:`/`https:`), `method`, `expectedStatus`, `timeoutMs`, and partial update validation.
   - *Independent verification:* Reviewed the generated code and tested edge cases (`ftp://` URLs, out-of-range timeouts, empty `PATCH` bodies). Caught two bugs in the initial output: `details` returned `{ path, message }` objects (which caused `[object Object]` in the frontend error join) and `fullSchema.partial()` with `.default()` / returning raw `payload` risked injecting defaults on `PATCH`.
   - *Outcome:* Fixed `serviceValidator.js` to use a separate `partialSchema` without `.default()`, return parsed/trimmed values, and format `details` as readable strings (`path: message`), verified with unit tests.

2. **Timeout-Safe Health Checker (`server/src/services/healthChecker.js`)**
   - *How Code0 helped:* Implemented `runEndpointCheck(service)` using Node's native `fetch`, `AbortController`, `performance.now()` latency measurement, and `finally` timer cleanup.
   - *Independent verification:* Tested against live endpoints covering matching status (`200` -> `UP`), status mismatch (expected `204`, got `200` -> `DOWN`), unreachable host (`fetch failed` -> `DOWN`), and forced `200ms` timeout (`Timed out after 200ms` -> `DOWN`), plus mocked unit tests.
   - *Outcome:* Reliable classification across `UP`, `DEGRADED` (>1500 ms), and `DOWN` without leaked timers or unhandled rejections.

3. **Frontend Status & History UI (`client/src/components/ServiceList.jsx`, `HistoryModal.jsx`)**
   - *How Code0 helped:* Enhanced `ServiceList.jsx` to display HTTP status code alongside latency (`200 • 145 ms`) and surface `lastError` under `DOWN` services, and updated `HistoryModal.jsx` with an `.info-bar` showing `Expected Status` and `Timeout` alongside uptime percentage.
   - *Independent verification:* Inspected the generated JSX, added missing `.down-error` and `.info-bar` CSS rules in `client/src/index.css`, and verified production bundling via `npm run build`.
   - *Outcome:* Clean, readable dashboard and check-history modal with consistent dark-theme styling.

---

## Known Limitations
- **Single-Workspace Scope:** Authentication and multi-tenant RBAC are not included in this MVP to keep the monitoring workflow focused.
- **On-Demand Checks:** Health checks are triggered manually (`Run Check` / `Check All`) rather than via a background distributed worker/cron scheduler.
- **Network Reachability:** Endpoints hosted on `localhost` can only be checked when running ServicePulse locally, not from a cloud-deployed backend.
