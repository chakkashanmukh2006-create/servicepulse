/**
 * Execute a live HTTP health check for a monitored service.
 *
 * TODO(Code0 - Task 2):
 * Implement real endpoint checking using Node's native fetch + AbortController:
 * 1. Create an AbortController and schedule abort() after service.timeoutMs.
 * 2. Measure start time with performance.now() (or Date.now()).
 * 3. Send fetch(service.url, { method: service.method, signal: controller.signal }).
 * 4. Clear the timeout in a finally block!
 * 5. Compute latencyMs = Math.round(performance.now() - start).
 * 6. Classify status:
 *    - If response.status === service.expectedStatus:
 *        latencyMs > 1500 ? 'DEGRADED' : 'UP'
 *    - Else: 'DOWN' with errorMessage `Expected ${service.expectedStatus}, got ${response.status}`
 * 7. Catch AbortError -> status 'DOWN', statusCode: null, errorMessage: `Timed out after ${service.timeoutMs}ms`
 * 8. Catch network errors -> status 'DOWN', statusCode: null, errorMessage: err.message
 *
 * Return shape must match:
 * { status: 'UP' | 'DEGRADED' | 'DOWN', statusCode: number | null, latencyMs: number, errorMessage: string | null }
 */
export async function runEndpointCheck(service) {
  return {
    status: 'DOWN',
    statusCode: null,
    latencyMs: 0,
    errorMessage: `Health checker not yet implemented for ${service.url} (complete Task 2 with Code0)`,
  };
}
