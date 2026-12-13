import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { simulateDelay } from '../services/delay';
import {
  buildStorageKey,
  getStorageItem,
  removeStorageItem,
  setStorageItem,
} from '../utils/storage';

const AUTH_KEY = 'auth_session';
const AuthContext = createContext(null);

export function deriveInitials(name, email) {
  const source = (name || email || 'DF').trim();
  const parts = source.replace(/@.*$/, '').split(/[\s._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function deriveNameFromEmail(email) {
  const local = String(email || '').split('@')[0] || 'Developer';
  return local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function readSessionStorage() {
  if (typeof window === 'undefined' || !window.sessionStorage) return null;
  try {
    const raw = window.sessionStorage.getItem(buildStorageKey(AUTH_KEY));
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function writeSessionStorage(value) {
  if (typeof window === 'undefined' || !window.sessionStorage) return;
  try {
    window.sessionStorage.setItem(buildStorageKey(AUTH_KEY), JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

function clearSessionStorage() {
  if (typeof window === 'undefined' || !window.sessionStorage) return;
  try {
    window.sessionStorage.removeItem(buildStorageKey(AUTH_KEY));
  } catch {
    // Ignore restricted environments
  }
}

function loadInitialUser() {
  const fromLocal = getStorageItem(AUTH_KEY, null);
  const candidate = fromLocal || readSessionStorage();
  if (
    candidate &&
    typeof candidate === 'object' &&
    candidate.demoSession === true &&
    typeof candidate.email === 'string' &&
    typeof candidate.name === 'string'
  ) {
    return {
      name: candidate.name,
      email: candidate.email,
      initials: candidate.initials || deriveInitials(candidate.name, candidate.email),
      avatarUrl: typeof candidate.avatarUrl === 'string' ? candidate.avatarUrl : '',
      demoSession: true,
      authMethod: candidate.authMethod || 'email',
    };
  }
  return null;
}

function persistSession(session, rememberMe) {
  if (rememberMe) {
    clearSessionStorage();
    setStorageItem(AUTH_KEY, session);
  } else {
    removeStorageItem(AUTH_KEY);
    writeSessionStorage(session);
  }
}

/**
 * Provides simulated authentication state (`user`, `isAuthenticated`, `loading`)
 * and actions (`login`, `signup`, `loginWithGitHub`, `logout`).
 * Never stores passwords or tokens.
 */
export function AuthProvider({ children, simulatedDelayMs = 220 }) {
  const [user, setUser] = useState(() => loadInitialUser());
  const [loading, setLoading] = useState(false);

  const login = useCallback(
    async ({ email, rememberMe = false }) => {
      setLoading(true);
      try {
        await simulateDelay(simulatedDelayMs);
        const cleanEmail = email.trim();
        const name = deriveNameFromEmail(cleanEmail);
        const session = {
          name,
          email: cleanEmail,
          initials: deriveInitials(name, cleanEmail),
          demoSession: true,
          authMethod: 'email',
        };
        persistSession(session, rememberMe);
        setUser(session);
        return session;
      } finally {
        setLoading(false);
      }
    },
    [simulatedDelayMs]
  );

  const signup = useCallback(
    async ({ name, email, rememberMe = true }) => {
      setLoading(true);
      try {
        await simulateDelay(simulatedDelayMs);
        const cleanName = name.trim();
        const cleanEmail = email.trim();
        const session = {
          name: cleanName,
          email: cleanEmail,
          initials: deriveInitials(cleanName, cleanEmail),
          demoSession: true,
          authMethod: 'signup',
        };
        persistSession(session, rememberMe);
        setUser(session);
        return session;
      } finally {
        setLoading(false);
      }
    },
    [simulatedDelayMs]
  );

  const loginWithGitHub = useCallback(
    async ({ rememberMe = true } = {}) => {
      setLoading(true);
      try {
        await simulateDelay(simulatedDelayMs);
        const session = {
          name: 'Arjun Mehta (GitHub Demo)',
          email: 'arjun@devflow.ai',
          initials: 'AM',
          demoSession: true,
          authMethod: 'github-demo',
        };
        persistSession(session, rememberMe);
        setUser(session);
        return session;
      } finally {
        setLoading(false);
      }
    },
    [simulatedDelayMs]
  );

  const logout = useCallback(() => {
    removeStorageItem(AUTH_KEY);
    clearSessionStorage();
    setUser(null);
  }, []);

  const updateProfile = useCallback(({ name, email, avatarUrl }) => {
    setUser((prev) => {
      if (!prev) return prev;
      const nextName = typeof name === 'string' && name.trim() ? name.trim() : prev.name;
      const nextEmail = typeof email === 'string' && email.trim() ? email.trim() : prev.email;
      const nextAvatar =
        typeof avatarUrl === 'string' ? avatarUrl : typeof prev.avatarUrl === 'string' ? prev.avatarUrl : '';
      const nextSession = {
        ...prev,
        name: nextName,
        email: nextEmail,
        initials: deriveInitials(nextName, nextEmail),
        avatarUrl: nextAvatar,
      };
      const hasLocalSession = Boolean(getStorageItem(AUTH_KEY, null));
      persistSession(nextSession, hasLocalSession);
      return nextSession;
    });
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user?.demoSession),
      loading,
      login,
      signup,
      loginWithGitHub,
      logout,
      updateProfile,
    }),
    [user, loading, login, signup, loginWithGitHub, logout, updateProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook for consuming AuthContext.
 */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }
  return ctx;
}
