export const STORAGE_PREFIX = 'devflow:v1:';

/**
 * Builds the versioned LocalStorage key.
 * @param {string} key
 * @returns {string}
 */
export function buildStorageKey(key) {
  const normalized = String(key || '').trim();
  if (!normalized) {
    throw new Error('Storage key must be a non-empty string.');
  }
  return normalized.startsWith(STORAGE_PREFIX)
    ? normalized
    : `${STORAGE_PREFIX}${normalized}`;
}

function getLocalStorage() {
  if (typeof window === 'undefined' || !window.localStorage) {
    return null;
  }
  return window.localStorage;
}

/**
 * Safely reads and parses a JSON value from LocalStorage.
 * Returns `fallback` if storage is unavailable, key is missing, or JSON is corrupted.
 *
 * @template T
 * @param {string} key
 * @param {T} [fallback=null]
 * @returns {T}
 */
export function getStorageItem(key, fallback = null) {
  const store = getLocalStorage();
  if (!store) return fallback;

  const prefixedKey = buildStorageKey(key);
  let raw = null;
  try {
    raw = store.getItem(prefixedKey);
  } catch {
    return fallback;
  }

  if (raw === null || raw === undefined) {
    return fallback;
  }

  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * Safely serializes and writes a value to LocalStorage under the versioned prefix.
 * Returns true when saved, false if storage is unavailable or quota is exceeded.
 *
 * @param {string} key
 * @param {unknown} value
 * @returns {boolean}
 */
export function setStorageItem(key, value) {
  const store = getLocalStorage();
  if (!store) return false;

  const prefixedKey = buildStorageKey(key);
  try {
    store.setItem(prefixedKey, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/**
 * Safely removes a prefixed key from LocalStorage.
 *
 * @param {string} key
 * @returns {boolean}
 */
export function removeStorageItem(key) {
  const store = getLocalStorage();
  if (!store) return false;

  const prefixedKey = buildStorageKey(key);
  try {
    store.removeItem(prefixedKey);
    return true;
  } catch {
    return false;
  }
}
