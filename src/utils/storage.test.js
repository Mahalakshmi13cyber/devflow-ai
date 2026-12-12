import { beforeEach, describe, expect, it } from 'vitest';
import {
  STORAGE_PREFIX,
  buildStorageKey,
  getStorageItem,
  removeStorageItem,
  setStorageItem,
} from './storage';

describe('storage utility', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('applies the versioned devflow: prefix to keys', () => {
    expect(STORAGE_PREFIX.startsWith('devflow:')).toBe(true);
    expect(buildStorageKey('settings')).toBe(`${STORAGE_PREFIX}settings`);
    expect(buildStorageKey(`${STORAGE_PREFIX}settings`)).toBe(`${STORAGE_PREFIX}settings`);
  });

  it('stores, retrieves, and removes JSON values safely', () => {
    const payload = { theme: 'dark', compact: true };
    expect(setStorageItem('prefs', payload)).toBe(true);
    expect(window.localStorage.getItem(`${STORAGE_PREFIX}prefs`)).toBe(JSON.stringify(payload));
    expect(getStorageItem('prefs', null)).toEqual(payload);

    expect(removeStorageItem('prefs')).toBe(true);
    expect(getStorageItem('prefs', { fallback: true })).toEqual({ fallback: true });
  });

  it('survives corrupted JSON in LocalStorage and returns fallback safely', () => {
    window.localStorage.setItem(`${STORAGE_PREFIX}broken`, '{not-valid-json:::');
    const fallback = { safe: true, count: 0 };

    expect(() => getStorageItem('broken', fallback)).not.toThrow();
    expect(getStorageItem('broken', fallback)).toEqual(fallback);
  });
});
