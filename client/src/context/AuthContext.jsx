import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => authService.getSession());
  const [authLoading, setAuthLoading] = useState(false);
  const [initializing, setInitializing] = useState(() => Boolean(authService.getSession()?.token));

  useEffect(() => {
    let active = true;
    const verify = async () => {
      const stored = authService.getSession();
      if (!stored?.token) {
        if (active) setInitializing(false);
        return;
      }

      try {
        const verifiedUser = await authService.getMe();
        if (active) {
          setSession({ token: stored.token, user: verifiedUser });
        }
      } catch (err) {
        if (err?.status === 401 && active) {
          authService.logout();
          setSession(null);
        }
      } finally {
        if (active) setInitializing(false);
      }
    };

    verify();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    setAuthLoading(true);
    try {
      const nextSession = await authService.login(credentials);
      setSession(nextSession);
      return nextSession;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const register = useCallback(async (payload) => {
    setAuthLoading(true);
    try {
      const nextSession = await authService.register(payload);
      setSession(nextSession);
      return nextSession;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setSession(null);
  }, []);

  const updateSessionUser = useCallback((partialUser) => {
    setSession((prev) => {
      if (!prev) return prev;
      const updated = {
        ...prev,
        user: { ...prev.user, ...partialUser },
      };
      localStorage.setItem('vr_auth_session', JSON.stringify(updated));
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user || null,
        isAuthenticated: Boolean(session?.token && session?.user),
        authLoading,
        initializing,
        login,
        register,
        logout,
        updateSessionUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
