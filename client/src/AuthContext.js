import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI, playerAPI } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  const fetchPlayer = useCallback(async () => {
    try {
      const data = await playerAPI.getState();
      setUser(data.player || data);
    } catch {
      localStorage.removeItem('token');
      setToken(null);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    if (token) {
      fetchPlayer().finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token, fetchPlayer]);

  const login = async (credentials) => {
    const data = await authAPI.login(credentials);
    localStorage.setItem('token', data.token);
    setToken(data.token);
    setUser(data.player);
    return data;
  };

  const signup = async (details) => {
    const data = await authAPI.signup(details);
    localStorage.setItem('token', data.token);
    setToken(data.token);
    setUser(data.player);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    await fetchPlayer();
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, signup, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

export default AuthContext;
