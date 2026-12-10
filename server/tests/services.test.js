import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { validateServiceInput } from '../src/validators/serviceValidator.js';
import { runEndpointCheck } from '../src/services/healthChecker.js';
import { errorHandler } from '../src/middleware/errorHandler.js';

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

test('validateServiceInput accepts valid payload and applies defaults', () => {
  const parsed = validateServiceInput({
    name: '  Auth API  ',
    url: 'https://httpbin.org/status/200',
  });

  assert.equal(parsed.name, 'Auth API');
  assert.equal(parsed.method, 'GET');
  assert.equal(parsed.expectedStatus, 200);
  assert.equal(parsed.timeoutMs, 3000);
});

test('validateServiceInput rejects non-http/https URLs and invalid timeoutMs', () => {
  assert.throws(
    () =>
      validateServiceInput({
        name: 'FTP Service',
        url: 'ftp://example.com/file',
      }),
    (err) => err.statusCode === 400 && err.details.some((d) => d.includes('http://'))
  );

  assert.throws(
    () =>
      validateServiceInput({
        name: 'Fast Timeout',
        url: 'https://example.com',
        timeoutMs: 100,
      }),
    (err) => err.statusCode === 400
  );
});

test('validateServiceInput partial mode rejects empty body and preserves omitted fields', () => {
  assert.throws(
    () => validateServiceInput({}, { partial: true }),
    (err) => err.statusCode === 400
  );

  const partial = validateServiceInput({ name: 'Renamed API' }, { partial: true });
  assert.deepEqual(partial, { name: 'Renamed API' });
});

test('runEndpointCheck returns UP, DOWN on status mismatch, and DOWN on timeout', async () => {
  const originalFetch = global.fetch;

  try {
    // 1. Matching 200 -> UP
    global.fetch = async () => ({ status: 200 });
    const upResult = await runEndpointCheck({
      url: 'https://example.com',
      method: 'GET',
      expectedStatus: 200,
      timeoutMs: 2000,
    });
    assert.equal(upResult.status, 'UP');
    assert.equal(upResult.statusCode, 200);
    assert.equal(upResult.errorMessage, null);

    // 2. Status mismatch -> DOWN
    global.fetch = async () => ({ status: 503 });
    const mismatchResult = await runEndpointCheck({
      url: 'https://example.com',
      method: 'GET',
      expectedStatus: 200,
      timeoutMs: 2000,
    });
    assert.equal(mismatchResult.status, 'DOWN');
    assert.equal(mismatchResult.statusCode, 503);
    assert.match(mismatchResult.errorMessage, /Expected 200, got 503/);

    // 3. Timeout AbortError -> DOWN
    global.fetch = async () => {
      const err = new Error('The operation was aborted');
      err.name = 'AbortError';
      throw err;
    };
    const timeoutResult = await runEndpointCheck({
      url: 'https://example.com',
      method: 'GET',
      expectedStatus: 200,
      timeoutMs: 1500,
    });
    assert.equal(timeoutResult.status, 'DOWN');
    assert.equal(timeoutResult.statusCode, null);
    assert.match(timeoutResult.errorMessage, /Timed out after 1500ms/);
  } finally {
    global.fetch = originalFetch;
  }
});

test('errorHandler returns 400 JSON for Mongoose CastError', () => {
  let statusCode = null;
  let jsonBody = null;

  const mockRes = {
    status(code) {
      statusCode = code;
      return this;
    },
    json(body) {
      jsonBody = body;
      return this;
    },
  };

  const castError = new Error('Cast to ObjectId failed');
  castError.name = 'CastError';

  errorHandler(castError, {}, mockRes, () => {});
  assert.equal(statusCode, 400);
  assert.equal(jsonBody.error, 'Invalid service ID format');
});
