import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/services';
import { clearAuthStorage, TOKEN_KEYS } from '../api/client';
import type { AuthResponse, Role, User } from '../types';

interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setSession: (auth: AuthResponse) => void;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  getDashboardPath: (role?: Role) => string;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem(TOKEN_KEYS.user);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  });
  const [isLoading, setIsLoading] = useState<boolean>(!!localStorage.getItem(TOKEN_KEYS.access));

  const setSession = useCallback((auth: AuthResponse) => {
    localStorage.setItem(TOKEN_KEYS.access, auth.accessToken);
    localStorage.setItem(TOKEN_KEYS.refresh, auth.refreshToken);
    localStorage.setItem(TOKEN_KEYS.user, JSON.stringify(auth.user));
    setUser(auth.user);
  }, []);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_KEYS.access);
    if (!token) {
      setUser(null);
      setIsLoading(false);
      return;
    }
    try {
      const fresh = await authApi.me();
      localStorage.setItem(TOKEN_KEYS.user, JSON.stringify(fresh));
      setUser(fresh);
    } catch {
      clearAuthStorage();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (localStorage.getItem(TOKEN_KEYS.access)) {
      refreshUser();
    } else {
      setIsLoading(false);
    }
  }, [refreshUser]);

  const logout = useCallback(async () => {
    try {
      if (localStorage.getItem(TOKEN_KEYS.access)) {
        await authApi.logout();
      }
    } catch {
      // Ignore logout network failures and clear local session
    } finally {
      clearAuthStorage();
      setUser(null);
    }
  }, []);

  const getDashboardPath = useCallback(
    (role?: Role) => {
      const r = role || user?.role;
      if (r === 'ADMIN') return '/admin/dashboard';
      if (r === 'RECRUITER') return '/recruiter/dashboard';
      return '/candidate/dashboard';
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        setSession,
        refreshUser,
        logout,
        getDashboardPath,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
