import { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react';
import type { User, ApiResponse, LoginResponse } from '../types';
import {
  getToken,
  getUser,
  setToken as saveToken,
  setUser as saveUser,
  clearAuth,
} from '../utils/auth';
import request, { setUnauthorizedHandler } from '../utils/request';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoggedIn: boolean;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => getUser());
  const [token, setToken] = useState<string | null>(() => getToken());
  const [loading, setLoading] = useState(false);

  const isLoggedIn = token !== null;

  const logout = useCallback(() => {
    clearAuth();
    setUser(null);
    setToken(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(() => {});
  }, [logout]);

  const login = useCallback(async (username: string, password: string) => {
    setLoading(true);
    try {
      const res = await request.post<unknown, ApiResponse<LoginResponse>>('/auth/login', {
        username,
        password,
      });
      saveToken(res.data.token);
      saveUser(res.data.user);
      setToken(res.data.token);
      setUser(res.data.user);
    } finally {
      setLoading(false);
    }
  }, []);

  const register = useCallback(async (username: string, email: string, password: string) => {
    setLoading(true);
    try {
      await request.post<unknown, ApiResponse>('/auth/register', {
        username,
        email,
        password,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const value = useMemo<AuthState>(
    () => ({ user, token, isLoggedIn, loading, login, register, logout }),
    [user, token, isLoggedIn, loading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
