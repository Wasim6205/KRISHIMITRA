import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest, getStoredToken, setStoredToken } from '../lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading');

  const refreshSession = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setStatus('unauthenticated');
      return null;
    }

    setStatus('loading');
    try {
      const res = await apiRequest('/auth/me', { token });
      setUser(res.data.user);
      setStatus('authenticated');
      return res.data.user;
    } catch (err) {
      setUser(null);
      if (err?.status === 401 || err?.status === 403) {
        setStoredToken(null);
        setStatus('unauthenticated');
      } else {
        setStatus('error');
      }
      return null;
    }
  }, []);

  useEffect(() => {
    refreshSession();
  }, [refreshSession]);

  const register = useCallback(async (formData) => {
    const res = await apiRequest('/auth/register', {
      method: 'POST',
      body: formData,
      token: null
    });
    setStoredToken(res.data.token);
    setUser(res.data.user);
    setStatus('authenticated');
    return res.data.user;
  }, []);

  const login = useCallback(async (credentials) => {
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: credentials,
      token: null
    });
    setStoredToken(res.data.token);
    setUser(res.data.user);
    setStatus('authenticated');
    return res.data.user;
  }, []);

  const logout = useCallback(() => {
    setStoredToken(null);
    setUser(null);
    setStatus('unauthenticated');
  }, []);

  const value = useMemo(
    () => ({
      user,
      status,
      isAuthenticated: status === 'authenticated' && Boolean(user),
      register,
      login,
      logout,
      refreshSession
    }),
    [user, status, register, login, logout, refreshSession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
