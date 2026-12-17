import { ArrowRight, Compass } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mobile, setMobile] = useState('');
  const [currentClass, setCurrentClass] = useState<'CLASS_10' | 'CLASS_12' | 'PASSED'>('CLASS_12');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register({ fullName, email, password, mobile: mobile || undefined, currentClass });
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-5xl items-center justify-center px-4 py-14 sm:px-6">
      <div className="bg-card grid w-full overflow-hidden rounded-3xl shadow-xl md:grid-cols-12">
        <div className="bg-mood-2 flex flex-col justify-between p-8 md:col-span-5">
          <div>
            <div className="flex items-center gap-2 font-extrabold text-white">
              <Compass className="h-5 w-5 text-[#FF5A36]" />
              <span>StreamSmart</span>
            </div>
            <h2 className="mt-6 text-2xl font-extrabold text-white">
              {mode === 'login' ? 'Welcome back, student.' : 'Start your career plan.'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Save your ML quiz results, track stream readiness, and download personalized PDF
              career guides.
            </p>
          </div>
          <p className="mt-8 text-xs text-slate-400">
            Class 10th &amp; 12th Career Guidance Platform
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-8 md:col-span-7">
          <h1 className="text-2xl font-extrabold text-mood-2">
            {mode === 'login' ? 'Sign in to StreamSmart' : 'Create Student Account'}
          </h1>

          {error && (
            <div className="bg-accent-soft mt-4 rounded-xl px-4 py-2.5 text-xs font-semibold">
              {error}
            </div>
          )}

          <div className="mt-6 space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-bold uppercase text-secondary">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aarav Sharma"
                  className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-mood-1 px-3.5 py-2.5 text-sm text-mood-2 outline-none focus:border-[#FF5A36]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase text-secondary">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@example.com"
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-mood-1 px-3.5 py-2.5 text-sm text-mood-2 outline-none focus:border-[#FF5A36]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-secondary">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-mood-1 px-3.5 py-2.5 text-sm text-mood-2 outline-none focus:border-[#FF5A36]"
              />
            </div>

            {mode === 'register' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase text-secondary">
                    Current Class
                  </label>
                  <select
                    value={currentClass}
                    onChange={(e) =>
                      setCurrentClass(e.target.value as 'CLASS_10' | 'CLASS_12' | 'PASSED')
                    }
                    className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-mood-1 px-3.5 py-2.5 text-sm text-mood-2 outline-none focus:border-[#FF5A36]"
                  >
                    <option value="CLASS_10">Class 10th</option>
                    <option value="CLASS_12">Class 12th</option>
                    <option value="PASSED">12th Passed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-secondary">
                    Mobile (Optional)
                  </label>
                  <input
                    type="tel"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="9876543210"
                    className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-mood-1 px-3.5 py-2.5 text-sm text-mood-2 outline-none focus:border-[#FF5A36]"
                  />
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-accent mt-6 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold disabled:opacity-50"
          >
            {submitting
              ? 'Please wait...'
              : mode === 'login'
              ? 'Sign In'
              : 'Create Account'}
            <ArrowRight className="h-4 w-4" />
          </button>

          <p className="mt-5 text-center text-xs text-secondary">
            {mode === 'login' ? (
              <>
                New to StreamSmart?{' '}
                <Link to="/register" className="font-bold text-accent hover:underline">
                  Create an account
                </Link>
              </>
            ) : (
              <>
                Already registered?{' '}
                <Link to="/login" className="font-bold text-accent hover:underline">
                  Sign in
                </Link>
              </>
            )}
          </p>
        </form>
      </div>
    </div>
  );
}
