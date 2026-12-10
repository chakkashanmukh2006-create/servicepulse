# ServicePulse — Code0 Hands-On Guide (Complete These 4 Tasks in VS Code)

Open this `servicepulse` folder in **VS Code** with the **Code0 (`frigga.code0`)** extension installed.
Delete this `CODE0_GUIDE.md` file before your final GitHub push (or keep only `README.md` clean and public).

---

## Step 0: Install Dependencies & Start Locally (10 mins)
1. Create a free MongoDB Atlas cluster at https://www.mongodb.com/atlas (allow IP `0.0.0.0/0` under Network Access).
2. In terminal:
   ```bash
   cd server
   cp .env.example .env
   # Paste your MongoDB Atlas connection string into MONGO_URI inside server/.env
   npm install
   npm run dev
   ```
3. In a second terminal:
   ```bash
   cd client
   cp .env.example .env
   npm install
   npm run dev
   ```
4. Open `http://localhost:5173` — the starter UI should load!

---

## Your 4 Code0 Tasks (Log Every Result in `README.md`)

For **each** task below:
1. Ask **Code0** in VS Code to help implement or refine the file.
2. **Test it yourself** using the verification steps below.
3. Write down what Code0 produced, **what you verified/caught yourself**, and the final outcome in `README.md`.

### Task 1: Strict Input Validation (`server/src/validators/serviceValidator.js`)
- **Ask Code0:** *"Implement `validateServiceInput(payload, { partial })` in `server/src/validators/serviceValidator.js` using `zod`. Require valid `http://` or `https://` URLs, trimmed `name` (2-80 chars), `method` (`GET`|`HEAD`), `expectedStatus` (100-599), and `timeoutMs` (500-10000). Support partial updates when `partial: true`, reject empty PATCH bodies, and throw `AppError` with status `400` and field details on failure."*
- **Independently verify:**
  - Try creating a service in the UI with `ftp://example.com` → confirm `400` error appears in the modal.
  - Try `timeoutMs: 100` → confirm `400` error appears.
  - Try editing only `name` on an existing service → confirm `PATCH` works.

### Task 2: Timeout-Safe HTTP Health Checker (`server/src/services/healthChecker.js`)
- **Ask Code0:** *"Implement `runEndpointCheck(service)` in `server/src/services/healthChecker.js` using Node's native `fetch` and `AbortController`. Measure latency with `performance.now()`, enforce `service.timeoutMs`, always clear the timer in `finally`, classify `UP` (matching status and latency <= 1500ms), `DEGRADED` (matching status and latency > 1500ms), and `DOWN` (status mismatch, timeout `AbortError`, or network error)."*
- **Independently verify:** Add these 4 test endpoints in the UI and click **Run Check**:
  1. `https://httpbin.org/status/200` → expect **UP**
  2. `https://httpbin.org/status/500` → expect **DOWN**
  3. `https://httpbin.org/delay/5` (set Timeout to `2000` ms) → expect **DOWN** with timeout message
  4. `http://localhost:5001/api/health` → expect **UP**

### Task 3: Frontend Status, Error Details & History Polish (`client/src/components/ServiceList.jsx` & `HistoryModal.jsx`)
- **Ask Code0:** *"Enhance `ServiceList.jsx` to show `lastStatusCode` alongside latency, display `lastError` subtly beneath `DOWN` services, and format `lastCheckedAt` cleanly. Also inspect `HistoryModal.jsx` and add an `Expected Status / Timeout` info pill and cleaner error/empty state handling."*
- **Independently verify:**
  - Click **Run Check** on a slow/failing URL and check the error message renders neatly without overflowing the table.
  - Open **History**, run 2–3 checks, and verify the Uptime % updates accurately.
  - Stop the backend server and click **Check All** to verify the UI shows a clean red error banner instead of crashing.

### Task 4: Automated API & Unit Tests (`server/tests/services.test.js`)
- **Ask Code0:** *"Add unit and API tests in `server/tests/services.test.js` using `node:test`, `node:assert/strict`, and `supertest`. Test `validateServiceInput` (valid + invalid URLs, partial PATCH, empty PATCH), `runEndpointCheck` (mocking `global.fetch` for 200, 500, and AbortError timeout), and `PATCH /api/services/not-a-valid-id` returning `400`."*
- **Independently verify:**
  ```bash
  cd server
  npm test
  ```
  Confirm **all tests pass** with zero skipped tests.

---

## Final Checklist Before Pushing to GitHub
- [ ] Run `cd server && npm test` — all tests pass.
- [ ] Run `cd client && npm run build` — production build succeeds with zero errors.
- [ ] Take 3–4 screenshots → save in `docs/screenshots/` and link them in `README.md`.
- [ ] Record a 60–90 sec QuickTime demo video → upload (Google Drive / Loom / GitHub) and add link to `README.md`.
- [ ] Fill out all `[TODO]` sections in `README.md` with your real Code0 observations.
- [ ] Delete `CODE0_GUIDE.md` so the repo looks clean and production-ready.
- [ ] Push meaningful commits (not one giant commit!) to your public GitHub repo and reply to Arushi's email.
