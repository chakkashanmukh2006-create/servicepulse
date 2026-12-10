import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';

const app = createApp();

test('GET /api/health returns 200 and ok status', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'ok');
  assert.equal(res.body.service, 'servicepulse-api');
});

test('Unknown route returns 404 JSON error', async () => {
  const res = await request(app).get('/api/does-not-exist');
  assert.equal(res.status, 404);
  assert.match(res.body.error, /Route not found/);
});

/**
 * TODO(Code0 - Task 4):
 * Expand this test suite with Code0 to verify:
 * 1. validateServiceInput rejects non-http/https URLs (e.g. ftp://bad.com) and out-of-range timeoutMs.
 * 2. runEndpointCheck returns UP for 200, DOWN for 500, and DOWN on timeout (mock global.fetch in unit tests).
 * 3. Invalid MongoDB ObjectId on PATCH /api/services/not-an-id returns 400 instead of 500.
 */
