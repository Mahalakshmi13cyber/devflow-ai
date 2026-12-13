import { DEFAULT_SETTINGS } from '../data/mockData';
import { getStorageItem, removeStorageItem, setStorageItem } from '../utils/storage';
import { simulateDelay } from './delay';

const SETTINGS_KEY = 'settings';
const SIDEBAR_STORAGE_KEY = 'sidebar_collapsed';

let settingsWriteChain = Promise.resolve();

function mergeWithDefaults(stored) {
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

export const MAX_AVATAR_BYTES = 256 * 1024;

const DEMO_RESET_KEYS = [
  SETTINGS_KEY,
  'security_alerts',
  'security_scans',
  'ai_conversations',
  'saved_docs',
  'notifications',
  'connected_repos',
  'repos_view',
  SIDEBAR_STORAGE_KEY,
];

/**
 * Applies Warm Light / Warm Dark theme and compact density immediately to <html>.
 */
export function applyAppearancePreferences(appearance) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const isDark = appearance?.theme === 'dark';
  const isCompact = Boolean(appearance?.compactDensity);

  root.classList.toggle('dark', isDark);
  root.dataset.density = isCompact ? 'compact' : 'comfortable';
}

/**
 * Reads an uploaded small image file (<= 256 KB) as a Data URL for profile preview.
 */
export function readValidatedAvatarFile(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No file selected.'));
      return;
    }
    if (!String(file.type || '').startsWith('image/')) {
      reject(new Error('Please choose a valid image file (PNG, JPG, WebP, or SVG).'));
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      reject(new Error('Profile picture must be 256 KB or smaller.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Unable to read image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Validates the Change Password form without persisting any password value.
 */
export function validatePasswordChange({ currentPassword, newPassword, confirmPassword }) {
  const errors = {};
  if (!String(currentPassword || '').trim()) {
    errors.currentPassword = 'Enter your current password.';
  }
  const next = String(newPassword || '');
  if (next.length < 8) {
    errors.newPassword = 'New password must be at least 8 characters.';
  } else if (next === String(currentPassword || '')) {
    errors.newPassword = 'New password must differ from the current password.';
  }
  if (String(confirmPassword || '') !== next) {
    errors.confirmPassword = 'Passwords do not match.';
  }
  return errors;
}

/**
 * Loads user profile, integration, notification, and theme settings safely from LocalStorage.
 * Passwords and auth tokens are never stored.
 */
export async function getUserSettings(delayMs, signal) {
  await simulateDelay(delayMs, signal);
  return mergeWithDefaults(getStorageItem(SETTINGS_KEY, null));
}

/**
 * Persists partial or full non-sensitive settings updates to LocalStorage sequentially
 * so rapid toggles never overwrite each other.
 */
export async function updateUserSettings(patch, delayMs = 80, signal) {
  const run = settingsWriteChain.then(async () => {
    await simulateDelay(delayMs, signal);
    const current = mergeWithDefaults(getStorageItem(SETTINGS_KEY, null));
    const next = {
      profile: { ...current.profile, ...patch?.profile },
      security: { ...current.security, ...patch?.security },
      github: { ...current.github, ...patch?.github },
      notifications: { ...current.notifications, ...patch?.notifications },
      appearance: { ...current.appearance, ...patch?.appearance },
    };
    setStorageItem(SETTINGS_KEY, next);

    if (patch?.appearance) {
      applyAppearancePreferences(next.appearance);
      if (patch.appearance.sidebarDefault !== undefined) {
        setStorageItem(SIDEBAR_STORAGE_KEY, next.appearance.sidebarDefault === 'collapsed');
        if (typeof window !== 'undefined') {
          window.dispatchEvent(
            new CustomEvent('devflow:appearance-changed', { detail: next.appearance })
          );
        }
      }
    }

    return next;
  });

  settingsWriteChain = run.catch(() => {});
  return run;
}

/**
 * Restores all simulated workspace data (12 repos / 38 issues / 5 alerts) and default appearance.
 */
export async function resetAllDemoData(delayMs = 120, signal) {
  await simulateDelay(delayMs, signal);
  for (const key of DEMO_RESET_KEYS) {
    removeStorageItem(key);
  }
  const defaults = structuredClone(DEFAULT_SETTINGS);
  applyAppearancePreferences(defaults.appearance);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('devflow:appearance-changed', { detail: defaults.appearance })
    );
  }
  return defaults;
}
