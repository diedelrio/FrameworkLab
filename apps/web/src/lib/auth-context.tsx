'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { api, type User } from './api';

interface AuthState {
  user: User | null;
  /** Cierto mientras se resuelve la sesion inicial. */
  loading: boolean;
  /** Si el servidor tiene credenciales de Google configuradas. */
  googleEnabled: boolean;
  setUser: (user: User | null) => void;
  logout: () => Promise<void>;
  reload: () => Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [googleEnabled, setGoogleEnabled] = useState(false);

  const reload = useCallback(async () => {
    try {
      setUser(await api.me());
    } catch {
      // Un 401 aqui es lo normal para una visita anonima, no un error.
      setUser(null);
    }
  }, []);

  useEffect(() => {
    let active = true;

    // Sesion y proveedores se piden a la vez: son independientes.
    void Promise.allSettled([api.me(), api.providers()]).then(
      ([session, providers]) => {
        if (!active) return;

        setUser(session.status === 'fulfilled' ? session.value : null);
        setGoogleEnabled(
          providers.status === 'fulfilled' ? providers.value.google : false,
        );
        setLoading(false);
      },
    );

    return () => {
      active = false;
    };
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } finally {
      // Aunque la llamada falle, localmente ya no hay sesion.
      setUser(null);
    }
  }, []);

  const value = useMemo<AuthState>(
    () => ({ user, loading, googleEnabled, setUser, logout, reload }),
    [user, loading, googleEnabled, logout, reload],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de <AuthProvider>.');
  }
  return context;
}
