import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  clearSession,
  fetchQuizHistory,
  getLatestQuizResult,
  getSavedUser,
  loginStudent,
  registerStudent,
  saveSession,
} from '../lib/api';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { LoginPayload, QuizResult, RegisterPayload, StudentUser } from '../types/api';

interface AuthContextValue {
  user: StudentUser | null;
  quizHistory: QuizResult[];
  latestResult: QuizResult | null;
  login: (payload: LoginPayload) => Promise<StudentUser>;
  register: (payload: RegisterPayload) => Promise<StudentUser>;
  logout: () => void;
  refreshQuizHistory: () => Promise<void>;
  setLatestResult: (result: QuizResult) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<StudentUser | null>(() => getSavedUser());
  const [quizHistory, setQuizHistory] = useState<QuizResult[]>([]);
  const [latestResult, setLatestResultState] = useState<QuizResult | null>(() =>
    getLatestQuizResult()
  );

  const refreshQuizHistory = async () => {
    const items = await fetchQuizHistory();
    setQuizHistory(items);
  };

  useEffect(() => {
    if (isSupabaseConfigured && supabase) {
      supabase.auth.getSession().then(({ data }) => {
        if (data.session?.user) {
          const meta = data.session.user.user_metadata || {};
          const mapped: StudentUser = {
            id: data.session.user.id,
            fullName: String(meta.full_name || data.session.user.email?.split('@')[0] || 'Student'),
            email: data.session.user.email || '',
            currentClass: (meta.current_class as StudentUser['currentClass']) || 'CLASS_12',
            mobile: meta.mobile ? String(meta.mobile) : undefined,
            createdAt: data.session.user.created_at || new Date().toISOString(),
          };
          setUser(mapped);
          saveSession({ token: data.session.access_token, user: mapped });
        }
      });

      const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          const meta = session.user.user_metadata || {};
          const mapped: StudentUser = {
            id: session.user.id,
            fullName: String(meta.full_name || session.user.email?.split('@')[0] || 'Student'),
            email: session.user.email || '',
            currentClass: (meta.current_class as StudentUser['currentClass']) || 'CLASS_12',
            mobile: meta.mobile ? String(meta.mobile) : undefined,
            createdAt: session.user.created_at || new Date().toISOString(),
          };
          setUser(mapped);
          saveSession({ token: session.access_token, user: mapped });
        }
      });

      return () => sub.subscription.unsubscribe();
    }
  }, []);

  useEffect(() => {
    refreshQuizHistory();
  }, [user]);

  const login = async (payload: LoginPayload) => {
    const auth = await loginStudent(payload);
    setUser(auth.user);
    await refreshQuizHistory();
    return auth.user;
  };

  const register = async (payload: RegisterPayload) => {
    const auth = await registerStudent(payload);
    setUser(auth.user);
    await refreshQuizHistory();
    return auth.user;
  };

  const logout = () => {
    clearSession();
    setUser(null);
  };

  const setLatestResult = (result: QuizResult) => {
    setLatestResultState(result);
    setQuizHistory((prev) => [result, ...prev.filter((r) => r.id !== result.id)]);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        quizHistory,
        latestResult,
        login,
        register,
        logout,
        refreshQuizHistory,
        setLatestResult,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
