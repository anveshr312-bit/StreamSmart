import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  api,
  clearAuthStorage,
  getStoredToken,
  getStoredUser,
  setAuthStorage,
} from '../lib/api';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { User } from '../types/api';

interface AuthContextValue {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: {
    fullName: string;
    email: string;
    password: string;
    mobile?: string;
    currentClass: 'CLASS_10' | 'CLASS_12' | 'PASSED';
  }) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function mapSupabaseUser(supaUser: {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
}): User {
  const meta = supaUser.user_metadata || {};
  return {
    id: 0,
    fullName: String(meta.full_name || supaUser.email?.split('@')[0] || 'Student'),
    email: supaUser.email || '',
    mobile: meta.mobile ? String(meta.mobile) : undefined,
    currentClass: (meta.current_class as User['currentClass']) || 'CLASS_12',
    role: 'STUDENT',
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => getStoredUser());
  const [token, setToken] = useState<string | null>(() => getStoredToken());
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (isSupabaseConfigured && supabase) {
      supabase.auth
        .getSession()
        .then(({ data }) => {
          if (data.session?.user) {
            const mapped = mapSupabaseUser(data.session.user);
            setUser(mapped);
            setToken(data.session.access_token);
            setAuthStorage(data.session.access_token, mapped);
          }
        })
        .finally(() => setLoading(false));

      const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          const mapped = mapSupabaseUser(session.user);
          setUser(mapped);
          setToken(session.access_token);
          setAuthStorage(session.access_token, mapped);
        } else {
          setUser(null);
          setToken(null);
          clearAuthStorage();
        }
      });

      return () => sub.subscription.unsubscribe();
    }

    if (!token) {
      setLoading(false);
      return;
    }
    api
      .me()
      .then((me) => {
        setUser(me);
        setAuthStorage(token, me);
      })
      .catch(() => {
        clearAuthStorage();
        setToken(null);
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, [token]);

  const login = async (email: string, password: string) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message);
      if (data.user && data.session) {
        const mapped = mapSupabaseUser(data.user);
        setAuthStorage(data.session.access_token, mapped);
        setToken(data.session.access_token);
        setUser(mapped);
      }
      return;
    }

    const res = await api.login({ email, password });
    setAuthStorage(res.token, res.user);
    setToken(res.token);
    setUser(res.user);
  };

  const register = async (payload: {
    fullName: string;
    email: string;
    password: string;
    mobile?: string;
    currentClass: 'CLASS_10' | 'CLASS_12' | 'PASSED';
  }) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: payload.email,
        password: payload.password,
        options: {
          data: {
            full_name: payload.fullName,
            mobile: payload.mobile || null,
            current_class: payload.currentClass,
          },
        },
      });
      if (error) throw new Error(error.message);
      if (data.user) {
        await supabase.from('profiles').upsert({
          id: data.user.id,
          full_name: payload.fullName,
          email: payload.email,
          mobile: payload.mobile || null,
          current_class: payload.currentClass,
        });
        if (data.session) {
          const mapped = mapSupabaseUser(data.user);
          setAuthStorage(data.session.access_token, mapped);
          setToken(data.session.access_token);
          setUser(mapped);
        } else {
          throw new Error('Account created! Please check your email to confirm before signing in.');
        }
      }
      return;
    }

    const res = await api.register(payload);
    setAuthStorage(res.token, res.user);
    setToken(res.token);
    setUser(res.user);
  };

  const logout = () => {
    if (isSupabaseConfigured && supabase) {
      void supabase.auth.signOut();
    }
    clearAuthStorage();
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
