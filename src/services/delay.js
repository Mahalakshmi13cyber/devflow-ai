export const DEFAULT_SIMULATED_DELAY_MS = 150;

/**
 * Simulates short network latency so UI loading states behave realistically.
 * @param {number} [ms=DEFAULT_SIMULATED_DELAY_MS]
 * @returns {Promise<void>}
 */
export function simulateDelay(ms = DEFAULT_SIMULATED_DELAY_MS) {
  if (!ms || ms <= 0) {
    return Promise.resolve();
  }
  return new Promise((resolve) => setTimeout(resolve, ms));
}
