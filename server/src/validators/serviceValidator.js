import { z } from 'zod';
import { AppError } from '../middleware/errorHandler.js';

/**
 * TODO(Code0 - Task 1):
 * Replace this minimal placeholder with strict Zod validation:
 * - name: non-empty trimmed string (2..80 chars)
 * - url: valid URL starting strictly with http:// or https://
 * - method: 'GET' | 'HEAD' (default 'GET')
 * - expectedStatus: integer 100..599 (default 200)
 * - timeoutMs: integer 500..10000 (default 3000)
 * - Support partial updates when { partial: true } is passed (for PATCH).
 *
 * After generating with Code0, verify with invalid inputs:
 *   ftp://example.com, empty name, timeoutMs: -100, expectedStatus: 999
 */
export function validateServiceInput(payload, { partial = false } = {}) {
  if (!payload || typeof payload !== 'object') {
    throw new AppError('Request body must be a JSON object', 400);
  }

  if (!partial) {
    if (!payload.name || typeof payload.name !== 'string' || !payload.name.trim()) {
      throw new AppError('Service name is required', 400);
    }
    if (!payload.url || typeof payload.url !== 'string' || !payload.url.trim()) {
      throw new AppError('Service URL is required', 400);
    }
  }

  // Keep z imported so Code0 can build the schema right here cleanly
  void z;
  return payload;
}
