import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { StudentClass } from '../types/api';

interface AuthPageProps {
  mode: 'login' | 'register';
}

export function AuthPage({ mode }: AuthPageProps) {
  const navigate = useNavigate();
  const { login, register } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [currentClass, setCurrentClass] = useState<StudentClass>('CLASS_12');
  const [mobile, setMobile] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const isRegister = mode === 'register';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isRegister && !fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (isRegister) {
        await register({
          fullName,
          email,
          password,
          currentClass,
          mobile,
        });
      } else {
        await login({ email, password });
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCredentials = () => {
    setEmail('aarav@student.in');
    setPassword('password123');
    setError('');
  };

  return (
    <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch py-4">
      {/* Editorial Guidance Panel matching workspace aesthetic */}
      <section
        className="lg:col-span-5 rounded-3xl p-7 sm:p-9 flex flex-col justify-between gap-8"
        style={{
          backgroundColor: 'var(--surface-tint-primary)',
          border: '1px solid var(--border-hairline)',
        }}
      >
        <div className="space-y-4">
          <p className="text-xs font-semibold tracking-wide" style={{ color: 'var(--text-muted)' }}>
            Student Portal
          </p>
          <h1 className="font-display text-3xl font-bold leading-tight" style={{ color: 'var(--text)' }}>
            {isRegister ? 'Create your StreamSmart profile' : 'Welcome back to StreamSmart'}
          </h1>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            Save your aptitude quiz history, track matching degrees and scholarships, and download your personalised career roadmap PDF anytime.
          </p>
        </div>

        <ul className="space-y-3 text-sm">
          {[
            'Save unlimited Class 10th & 12th quiz assessments',
            'Download personalised PDF Career Guides',
            'Access verified Central & State college shortlists',
          ].map((point) => (
            <li key={point} className="flex items-start gap-2.5">
              <span
                className="w-5 h-5 rounded-full inline-flex items-center justify-center shrink-0 mt-0.5"
                style={{ backgroundColor: 'var(--primary)', color: 'var(--on-primary)' }}
              >
                <Check className="w-3 h-3" aria-hidden="true" />
              </span>
              <span>{point}</span>
            </li>
          ))}
        </ul>

        {!isRegister && (
          <div
            className="pt-5 space-y-2"
            style={{ borderTop: '1px solid var(--border-hairline)' }}
          >
            <p className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
              Quick Preview Account
            </p>
            <p className="text-xs" style={{ color: 'var(--text-subtle)' }}>
              aarav@student.in · password123
            </p>
            <button
              type="button"
              onClick={fillDemoCredentials}
              className="text-xs font-semibold underline cursor-pointer"
              style={{ color: 'var(--primary)' }}
            >
              Fill demo student credentials
            </button>
          </div>
        )}
      </section>

      {/* Form Panel */}
      <section className="lg:col-span-7 ss-panel p-7 sm:p-10">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-bold" style={{ color: 'var(--primary)' }}>
            {isRegister ? 'Register Student Account' : 'Sign in'}
          </h2>
          <Link
            to={isRegister ? '/login' : '/register'}
            className="text-xs font-semibold hover:underline"
            style={{ color: 'var(--text-muted)' }}
          >
            {isRegister ? 'Already registered? Sign in' : 'New student? Register'}
          </Link>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {isRegister && (
            <div className="space-y-1.5">
              <label htmlFor="auth-fullname" className="block text-sm font-semibold">
                Full Name
              </label>
              <input
                id="auth-fullname"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ananya Deshmukh"
                className="ss-input w-full px-4 py-3 text-sm"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="auth-email" className="block text-sm font-semibold">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@example.in"
              className="ss-input w-full px-4 py-3 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="auth-password" className="block text-sm font-semibold">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="ss-input w-full px-4 py-3 text-sm"
            />
          </div>

          {isRegister && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="auth-class" className="block text-sm font-semibold">
                  Current Class
                </label>
                <select
                  id="auth-class"
                  value={currentClass}
                  onChange={(e) => setCurrentClass(e.target.value as StudentClass)}
                  className="ss-input w-full px-4 py-3 text-sm cursor-pointer"
                >
                  <option value="CLASS_10">Class 10th</option>
                  <option value="CLASS_12">Class 12th</option>
                  <option value="PASSED">Class 12th Passed</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="auth-mobile" className="block text-sm font-semibold">
                  Mobile Number <span style={{ color: 'var(--text-subtle)' }}>(Optional)</span>
                </label>
                <input
                  id="auth-mobile"
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="10-digit mobile"
                  className="ss-input w-full px-4 py-3 text-sm"
                />
              </div>
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="text-sm font-medium px-4 py-3 rounded-xl"
              style={{ backgroundColor: 'var(--surface-tint-accent)', color: 'var(--text)' }}
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="ss-btn-primary w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm cursor-pointer disabled:opacity-60 mt-2"
          >
            <span>
              {submitting
                ? 'Please wait...'
                : isRegister
                  ? 'Create Student Account'
                  : 'Sign in to Dashboard'}
            </span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>
      </section>
    </div>
  );
}
