import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { FleetIqSession } from './types';

const STORAGE_KEY = 'fleetiq_session';

function readStoredSession(): FleetIqSession | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as FleetIqSession;
  } catch {
    return null;
  }
}

interface AuthContextValue {
  session: FleetIqSession | null;
  login: (session: FleetIqSession) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<FleetIqSession | null>(() => readStoredSession());

  const login = useCallback((next: FleetIqSession) => {
    setSession(next);
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      if (next.backofficeRole) {
        sessionStorage.setItem('backoffice_role', next.backofficeRole);
      } else {
        sessionStorage.removeItem('backoffice_role');
      }
    } catch {
      /* ignore */
    }
  }, []);

  const logout = useCallback(() => {
    setSession(null);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem('backoffice_role');
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo(() => ({ session, login, logout }), [session, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
