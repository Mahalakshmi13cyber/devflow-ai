export const DEFAULT_SIMULATED_DELAY_MS = 150;

/**
 * Simulates short network latency so UI loading states behave realistically.
 * Supports optional AbortSignal for cancelling pending simulated requests.
 *
 * @param {number} [ms=DEFAULT_SIMULATED_DELAY_MS]
 * @param {AbortSignal} [signal]
 * @returns {Promise<void>}
 */
export function simulateDelay(ms = DEFAULT_SIMULATED_DELAY_MS, signal) {
  if (signal?.aborted) {
    const err = new Error('Operation cancelled');
    err.name = 'AbortError';
    return Promise.reject(err);
  }

  if (!ms || ms <= 0) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', handleAbort);
      resolve();
    }, ms);

    function handleAbort() {
      clearTimeout(timer);
      const err = new Error('Operation cancelled');
      err.name = 'AbortError';
      reject(err);
    }

    signal?.addEventListener('abort', handleAbort, { once: true });
  });
}
