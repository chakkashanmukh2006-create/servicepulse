import { z } from 'zod';
import { AppError } from '../middleware/errorHandler.js';

const nameSchema = z
  .string()
  .trim()
  .min(2, 'Name must be at least 2 characters')
  .max(80, 'Name must be at most 80 characters');

const urlSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'http:' || parsed.protocol === 'https:';
      } catch {
        return false;
      }
    },
    { message: 'URL must start with http:// or https://' }
  );

const methodSchema = z.enum(['GET', 'HEAD']);
const expectedStatusSchema = z.number().int().min(100).max(599);
const timeoutMsSchema = z.number().int().min(500).max(10000);

const fullSchema = z.object({
  name: nameSchema,
  url: urlSchema,
  method: methodSchema.optional().default('GET'),
  expectedStatus: expectedStatusSchema.optional().default(200),
  timeoutMs: timeoutMsSchema.optional().default(3000),
});

export function validateServiceInput(payload, { partial = false } = {}) {
  if (!payload || typeof payload !== 'object') {
    throw new AppError('Request body must be a JSON object', 400);
  }

  // Reject empty PATCH bodies when partial is true
  if (partial && Object.keys(payload).length === 0) {
    throw new AppError('Partial body must contain at least one field', 400);
  }

  try {
    if (partial) {
      // For partial updates, use zodPartial() to make all fields optional
      const partialSchema = fullSchema.partial();
      const parsed = partialSchema.parse(payload);
      return parsed;
    } else {
      fullSchema.parse(payload);
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      const details = error.errors.map((err) => {
        const pathStr = err.path.length ? `${err.path.join('.')}: ` : '';
        return {
          path: err.path.join('.'),
          message: pathStr + err.message,
        };
      });
      throw new AppError('Validation failed', 400, details);
    }
    throw error;
  }

  return payload;
}
