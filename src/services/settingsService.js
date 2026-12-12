import { DEFAULT_SETTINGS } from '../data/mockData';
import { getStorageItem, setStorageItem } from '../utils/storage';
import { simulateDelay } from './delay';

const SETTINGS_KEY = 'settings';

/**
 * Loads user profile, integration, notification, and theme settings safely from LocalStorage.
 * Passwords and auth tokens are never stored.
 */
export async function getUserSettings(delayMs) {
  await simulateDelay(delayMs);
  const stored = getStorageItem(SETTINGS_KEY, null);
  if (!stored || typeof stored !== 'object') {
    return structuredClone(DEFAULT_SETTINGS);
  }
  return {
    profile: { ...DEFAULT_SETTINGS.profile, ...stored.profile },
    security: { ...DEFAULT_SETTINGS.security, ...stored.security },
    github: { ...DEFAULT_SETTINGS.github, ...stored.github },
    notifications: { ...DEFAULT_SETTINGS.notifications, ...stored.notifications },
    appearance: { ...DEFAULT_SETTINGS.appearance, ...stored.appearance },
  };
}

/**
 * Persists partial or full non-sensitive settings updates to LocalStorage.
 */
export async function updateUserSettings(patch, delayMs = 100) {
  await simulateDelay(delayMs);
  const current = await getUserSettings(0);
  const next = {
    profile: { ...current.profile, ...patch?.profile },
    security: { ...current.security, ...patch?.security },
    github: { ...current.github, ...patch?.github },
    notifications: { ...current.notifications, ...patch?.notifications },
    appearance: { ...current.appearance, ...patch?.appearance },
  };
  setStorageItem(SETTINGS_KEY, next);
  return next;
}
