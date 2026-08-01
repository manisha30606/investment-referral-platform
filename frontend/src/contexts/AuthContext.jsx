import { createContext, useContext, useEffect, useState } from 'react';
import { api, ApiError, setAccessToken } from '../lib/api';

const PROFILE_CACHE_KEY = 'nexachain.profile';

function cacheProfile(user) {
  sessionStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(user));
}
function readCachedProfile() {
  const raw = sessionStorage.getItem(PROFILE_CACHE_KEY);
  return raw ? JSON.parse(raw) : null;
}
function clearCachedProfile() {
  sessionStorage.removeItem(PROFILE_CACHE_KEY);
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      const token = await api.refresh();
      if (cancelled) return;
      if (token) {
        setUser(readCachedProfile());
      } else {
        clearCachedProfile();
      }
      setIsInitializing(false);
    }

    void restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const login = async (email, password) => {
    const result = await api.login({ email, password });
    setAccessToken(result.accessToken);
    cacheProfile(result.user);
    setUser(result.user);
  };

  const register = async (input) => {
    return api.register(input);
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
    } finally {
      setAccessToken(null);
      clearCachedProfile();
      setUser(null);
    }
  };

  const updateProfileFields = (fields) => {
    setUser((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...fields };
      cacheProfile(next);
      return next;
    });
  };

  return (
    <AuthContext.Provider
      value={{ user, isInitializing, login, register, logout, updateProfileFields }}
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
