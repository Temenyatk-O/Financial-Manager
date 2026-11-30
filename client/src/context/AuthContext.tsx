import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  apiClient,
  clearStoredAuth,
  getStoredToken,
  getStoredUserRaw,
  onUnauthorized,
  setStoredAuth,
} from '../api/client';
import type { AuthResponse, User } from '../api/types';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (name: string, email: string, password: string) => Promise<User>;
  logout: () => void;
  updateUser: (nextUser: User) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function parseStoredUser(): User | null {
  const raw = getStoredUserRaw();
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as User;
    if (parsed && typeof parsed.id === 'number' && typeof parsed.email === 'string') {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => getStoredToken());
  const [user, setUser] = useState<User | null>(() => (getStoredToken() ? parseStoredUser() : null));

  const logout = useCallback(() => {
    clearStoredAuth();
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    return onUnauthorized(() => {
      setToken(null);
      setUser(null);
    });
  }, []);

  const persistAuth = useCallback((res: AuthResponse) => {
    setStoredAuth(res.token, JSON.stringify(res.user));
    setToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<User> => {
      const res = await apiClient.post<AuthResponse>(
        '/auth/login',
        { email, password },
        { skipAuthRedirect: true }
      );
      return persistAuth(res);
    },
    [persistAuth]
  );

  const register = useCallback(
    async (name: string, email: string, password: string): Promise<User> => {
      const res = await apiClient.post<AuthResponse>(
        '/auth/register',
        { name, email, password },
        { skipAuthRedirect: true }
      );
      return persistAuth(res);
    },
    [persistAuth]
  );

  const updateUser = useCallback(
    (nextUser: User) => {
      setUser(nextUser);
      if (token) {
        setStoredAuth(token, JSON.stringify(nextUser));
      }
    },
    [token]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      login,
      register,
      logout,
      updateUser,
    }),
    [user, token, login, register, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
