import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Award,
  Building2,
  Compass,
  FileCheck2,
  GraduationCap,
  HelpCircle,
  Home,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  Moon,
  Search,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { MargCounselor } from './MargCounselor';

const NAV_ITEMS = [
  { label: 'Overview', to: '/', icon: Home },
  { label: 'Career Quiz', to: '/quiz', icon: Compass },
  { label: 'Degrees', to: '/degrees', icon: GraduationCap },
  { label: 'Colleges', to: '/colleges', icon: Building2 },
  { label: 'Exams', to: '/exams', icon: FileCheck2 },
  { label: 'Scholarships', to: '/scholarships', icon: Award },
  { label: 'Roadmaps', to: '/roadmap', icon: Map },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [counselorOpen, setCounselorOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickSearch.trim();
    if (!q) return;
    const lower = q.toLowerCase();
    if (lower.includes('iit') || lower.includes('nit') || lower.includes('aiims') || lower.includes('college')) {
      navigate('/colleges');
    } else if (lower.includes('jee') || lower.includes('neet') || lower.includes('cuet') || lower.includes('clat')) {
      navigate('/exams');
    } else if (lower.includes('scholar') || lower.includes('inspire') || lower.includes('pragati')) {
      navigate('/scholarships');
    } else {
      navigate('/degrees');
    }
    setQuickSearch('');
  };

  return (
    <div
      className="min-h-screen p-2.5 sm:p-4 lg:p-6 transition-colors duration-200"
      style={{ backgroundColor: 'var(--canvas)', color: 'var(--text)' }}
    >
      <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row gap-4 lg:gap-5 items-stretch">
        {/* Desktop Floating Left Sidebar Rail (inspired by DoDo reference) */}
        <aside
          aria-label="Workspace sidebar"
          className="hidden lg:flex w-[248px] shrink-0 flex-col justify-between ss-workspace-panel p-5 sticky top-6 h-[calc(100vh-3rem)]"
        >
          <div className="space-y-6">
            {/* Brand Wordmark */}
            <Link
              to="/"
              className="inline-flex items-center gap-2.5 px-2 whitespace-nowrap shrink-0 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4"
              style={{ outlineColor: 'var(--primary)' }}
            >
              <span
                className="w-8 h-8 rounded-xl inline-flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--primary)', color: 'var(--on-primary)' }}
              >
                <Compass className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="font-display text-xl font-bold tracking-tight" style={{ color: 'var(--text)' }}>
                StreamSmart
              </span>
            </Link>

            {/* Student Identity Block */}
            <div
              className="px-3 py-3 rounded-2xl flex items-center gap-3"
              style={{ backgroundColor: 'var(--surface-tint-soft)' }}
            >
              <span
                className="w-10 h-10 rounded-full inline-flex items-center justify-center shrink-0 font-display font-bold text-sm"
                style={{
                  backgroundColor: user ? 'var(--primary)' : 'var(--surface-tint-accent)',
                  color: user ? 'var(--on-primary)' : 'var(--text)',
                }}
              >
                {user ? user.fullName.charAt(0).toUpperCase() : <User className="w-4 h-4" aria-hidden="true" />}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold truncate" style={{ color: 'var(--text)' }}>
                  {user ? user.fullName : 'Student Guest'}
                </p>
                <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                  {user ? user.currentClass.replace('_', ' ') : 'Class 10th & 12th'}
                </p>
              </div>
            </div>

            {/* Vertical Navigation Links */}
            <nav aria-label="Primary navigation" className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-colors"
                    style={({ isActive }) => ({
                      backgroundColor: isActive ? 'var(--primary)' : 'transparent',
                      color: isActive ? 'var(--on-primary)' : 'var(--text-muted)',
                      fontWeight: isActive ? 600 : 500,
                    })}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}

              {user && (
                <NavLink
                  to="/dashboard"
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-colors"
                  style={({ isActive }) => ({
                    backgroundColor: isActive ? 'var(--primary)' : 'transparent',
                    color: isActive ? 'var(--on-primary)' : 'var(--text-muted)',
                    fontWeight: isActive ? 600 : 500,
                  })}
                >
                  <LayoutDashboard className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Dashboard</span>
                </NavLink>
              )}
            </nav>
          </div>

          {/* Bottom Inverted Help Center Card (DoDo motif -> Marg AI Counselor) */}
          <div
            className="rounded-2xl p-4 space-y-3"
            style={{
              backgroundColor: 'var(--inverted-bg)',
              color: 'var(--inverted-text)',
              border: '1px solid var(--border-hairline)',
            }}
          >
            <div className="flex items-center gap-2.5">
              <span
                className="w-8 h-8 rounded-xl inline-flex items-center justify-center shrink-0"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}
              >
                <HelpCircle className="w-4 h-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold truncate">Marg Help Center</p>
                <p className="text-[11px] opacity-75 truncate">Stream &amp; college Q&amp;A</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCounselorOpen(true)}
              className="w-full py-2 px-3 rounded-xl text-xs font-semibold cursor-pointer transition-opacity hover:opacity-90 whitespace-nowrap"
              style={{
                backgroundColor: 'var(--surface-elevated)',
                color: 'var(--text)',
              }}
            >
              Ask Marg Counselor
            </button>
          </div>
        </aside>

        {/* Main Workspace Container */}
        <div className="flex-1 min-w-0 ss-workspace-panel flex flex-col overflow-hidden">
          {/* Clean Workspace Top Bar */}
          <header
            className="px-4 sm:px-7 lg:px-8 h-16 flex items-center justify-between gap-4"
            style={{ borderBottom: '1px solid var(--border-hairline)' }}
          >
            {/* Mobile Brand + Menu Trigger */}
            <div className="flex lg:hidden items-center gap-3 min-w-0">
              <Link
                to="/"
                className="inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <span
                  className="w-8 h-8 rounded-xl inline-flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'var(--primary)', color: 'var(--on-primary)' }}
                >
                  <Compass className="w-4 h-4" aria-hidden="true" />
                </span>
                <span className="font-display text-lg font-bold tracking-tight" style={{ color: 'var(--text)' }}>
                  StreamSmart
                </span>
              </Link>
            </div>

            {/* Desktop Quick Search */}
            <form onSubmit={handleQuickSearch} className="hidden lg:flex items-center flex-1 max-w-sm">
              <div className="relative w-full">
                <Search
                  className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: 'var(--text-subtle)' }}
                  aria-hidden="true"
                />
                <label htmlFor="workspace-quick-search" className="sr-only">
                  Jump to degrees, colleges, exams, or scholarships
                </label>
                <input
                  id="workspace-quick-search"
                  type="text"
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  placeholder="Jump to JEE, IIT, B.Tech, scholarships..."
                  className="ss-input w-full pl-10 pr-4 py-2 text-xs sm:text-sm"
                />
              </div>
            </form>

            {/* Right Controls: Light/Dark Switch + Auth Actions */}
            <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
              {/* Segmented Light / Dark Toggle (inspired directly by DoDo top bar) */}
              <div
                role="group"
                aria-label="Color theme"
                className="inline-flex items-center gap-0.5 p-1 rounded-xl"
                style={{
                  backgroundColor: 'var(--surface-tint-soft)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  aria-pressed={theme === 'light'}
                  aria-label="Switch to Light mode"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                  style={{
                    backgroundColor: theme === 'light' ? 'var(--primary)' : 'transparent',
                    color: theme === 'light' ? 'var(--on-primary)' : 'var(--text-muted)',
                  }}
                >
                  <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Light</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  aria-pressed={theme === 'dark'}
                  aria-label="Switch to Dark mode"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors"
                  style={{
                    backgroundColor: theme === 'dark' ? 'var(--primary)' : 'transparent',
                    color: theme === 'dark' ? 'var(--on-primary)' : 'var(--text-muted)',
                  }}
                >
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Dark</span>
                </button>
              </div>

              {/* Desktop Auth Controls */}
              <div className="hidden lg:flex items-center gap-2.5">
                {user ? (
                  <>
                    <Link
                      to="/dashboard"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0"
                      style={{
                        backgroundColor: 'var(--surface-tint-primary)',
                        color: 'var(--text)',
                      }}
                    >
                      <User className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Dashboard</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="ss-btn-ghost inline-flex items-center gap-1.5 px-3.5 py-2 text-xs cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Logout</span>
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="px-3 py-2 text-xs font-semibold rounded-xl whitespace-nowrap shrink-0"
                      style={{ color: 'var(--text)' }}
                    >
                      Sign in
                    </Link>
                    <Link
                      to="/register"
                      className="ss-btn-primary px-4 py-2 text-xs whitespace-nowrap shrink-0"
                    >
                      Register
                    </Link>
                  </>
                )}
              </div>

              {/* Mobile Menu Button */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileMenuOpen}
                className="lg:hidden p-2 rounded-xl cursor-pointer"
                style={{
                  backgroundColor: 'var(--surface-elevated)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </header>

          {/* Mobile Drawer */}
          {mobileMenuOpen && (
            <div
              className="lg:hidden px-4 py-4 space-y-3"
              style={{
                backgroundColor: 'var(--surface)',
                borderBottom: '1px solid var(--border-hairline)',
              }}
            >
              <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-2">
                {NAV_ITEMS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3.5 py-2.5 rounded-xl text-sm font-medium"
                    style={({ isActive }) => ({
                      backgroundColor: isActive ? 'var(--primary)' : 'var(--surface-elevated)',
                      color: isActive ? 'var(--on-primary)' : 'var(--text)',
                    })}
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
              <div
                className="pt-3 flex items-center gap-2.5"
                style={{ borderTop: '1px solid var(--border-hairline)' }}
              >
                {user ? (
                  <>
                    <Link
                      to="/dashboard"
                      onClick={() => setMobileMenuOpen(false)}
                      className="ss-btn-primary flex-1 text-center px-4 py-2.5 text-sm"
                    >
                      Dashboard
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="ss-btn-ghost flex-1 px-4 py-2.5 text-sm cursor-pointer"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="ss-btn-ghost flex-1 text-center px-4 py-2.5 text-sm"
                    >
                      Sign in
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="ss-btn-primary flex-1 text-center px-4 py-2.5 text-sm"
                    >
                      Register
                    </Link>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Page Viewport */}
          <main className="flex-1 px-4 sm:px-7 lg:px-8 py-7 sm:py-8">
            {children}
          </main>

          {/* Compact Workspace Footer */}
          <footer
            className="px-4 sm:px-7 lg:px-8 py-7 grid grid-cols-1 md:grid-cols-12 gap-6 items-start"
            style={{ borderTop: '1px solid var(--border-hairline)' }}
          >
            <div className="md:col-span-6 space-y-1.5">
              <p className="font-display text-base font-bold" style={{ color: 'var(--text)' }}>
                StreamSmart
              </p>
              <p className="text-xs leading-relaxed max-w-md" style={{ color: 'var(--text-muted)' }}>
                Personalized stream selection, government college discovery, entrance exam calendars, and scholarship matching for Indian Class 10th and 12th students.
              </p>
            </div>
            <div className="md:col-span-3 space-y-1.5 text-xs">
              <p className="font-semibold" style={{ color: 'var(--text-subtle)' }}>
                Guidance
              </p>
              <div className="flex flex-col gap-1">
                <Link to="/quiz" className="hover:underline" style={{ color: 'var(--text)' }}>
                  Career Quiz
                </Link>
                <Link to="/roadmap" className="hover:underline" style={{ color: 'var(--text)' }}>
                  Career Roadmaps
                </Link>
                <Link to="/degrees" className="hover:underline" style={{ color: 'var(--text)' }}>
                  Degrees Explorer
                </Link>
              </div>
            </div>
            <div className="md:col-span-3 space-y-1.5 text-xs">
              <p className="font-semibold" style={{ color: 'var(--text-subtle)' }}>
                Directories
              </p>
              <div className="flex flex-col gap-1">
                <Link to="/colleges" className="hover:underline" style={{ color: 'var(--text)' }}>
                  Govt Colleges
                </Link>
                <Link to="/exams" className="hover:underline" style={{ color: 'var(--text)' }}>
                  Entrance Exams
                </Link>
                <Link to="/scholarships" className="hover:underline" style={{ color: 'var(--text)' }}>
                  Scholarships
                </Link>
              </div>
            </div>
          </footer>
        </div>
      </div>

      <MargCounselor isOpen={counselorOpen} onOpenChange={setCounselorOpen} />
    </div>
  );
}
