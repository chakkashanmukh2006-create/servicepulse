/**
 * Execute a live HTTP health check for a monitored service.
 *
 * Uses Node's native fetch + AbortController to enforce service.timeoutMs,
 * measures latency with performance.now(), and classifies the result as
 * UP, DEGRADED, or DOWN based on status match and latency threshold.
 */
export async function runEndpointCheck(service) {
  const controller = new AbortController();
  const timeoutTimer = setTimeout(() => controller.abort(), service.timeoutMs);
  const start = performance.now();

  try {
    const response = await fetch(service.url, {
      method: service.method,
      signal: controller.signal,
    });
    const statusCode = response.status;
    // Close unread body stream since only status code and latency are needed
    await response.body?.cancel?.();
    const latencyMs = Math.round(performance.now() - start);

    if (statusCode === service.expectedStatus) {
      const status = latencyMs > 1500 ? 'DEGRADED' : 'UP';
      return { status, statusCode, latencyMs, errorMessage: null };
    }

    return {
      status: 'DOWN',
      statusCode,
      latencyMs,
      errorMessage: `Expected ${service.expectedStatus}, got ${statusCode}`,
    };
  } catch (err) {
    if (err.name === 'AbortError') {
      return {
        status: 'DOWN',
        statusCode: null,
        latencyMs: Math.round(performance.now() - start),
        errorMessage: `Timed out after ${service.timeoutMs}ms`,
      };
    }
    return {
      status: 'DOWN',
      statusCode: null,
      latencyMs: Math.round(performance.now() - start),
      errorMessage: err.message,
    };
  } finally {
    clearTimeout(timeoutTimer);
  }
}
