import { Link } from 'react-router-dom';
import { ArrowRight, Download, GraduationCap, Map, Plus } from 'lucide-react';
import { CircularProgress } from '../components/CircularProgress';
import { useAuth } from '../context/AuthContext';
import { downloadCareerGuidePdf } from '../lib/pdfGuide';

const CLASS_LABEL: Record<string, string> = {
  CLASS_10: 'Class 10th Student',
  CLASS_12: 'Class 12th Student',
  PASSED: 'Class 12th Passed',
};

export function DashboardPage() {
  const { user, quizHistory } = useAuth();

  if (!user) {
    return (
      <div className="max-w-xl mx-auto ss-panel p-8 sm:p-10 text-center space-y-5">
        <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--primary)' }}>
          Sign in to View Your Dashboard
        </h1>
        <p className="text-sm sm:text-base" style={{ color: 'var(--text-muted)' }}>
          Your saved career assessments, profile details, and downloadable PDF guides appear here once signed in.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link to="/login" className="ss-btn-primary px-6 py-3 text-sm">
            Sign in
          </Link>
          <Link to="/register" className="ss-btn-ghost px-6 py-3 text-sm">
            Register
          </Link>
        </div>
      </div>
    );
  }

  const latest = quizHistory[0] || null;

  return (
    <div className="space-y-8">
      {/* Top Personalized Greeting & Actions */}
      <section className="ss-panel p-7 sm:p-9 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold tracking-wide" style={{ color: 'var(--text-muted)' }}>
            {CLASS_LABEL[user.currentClass] || user.currentClass} · {user.email}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold" style={{ color: 'var(--text)' }}>
            Welcome back, <span style={{ color: 'var(--primary)' }}>{user.fullName}</span>
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Review your saved stream assessments, explore matching degrees, or download your career guide PDF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            to="/quiz"
            className="ss-btn-primary inline-flex items-center gap-2 px-5 py-3 text-sm whitespace-nowrap"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>New Assessment</span>
          </Link>
          {latest && (
            <button
              type="button"
              onClick={() => downloadCareerGuidePdf(latest, user)}
              className="ss-btn-accent inline-flex items-center gap-2 px-5 py-3 text-sm cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download PDF Guide</span>
            </button>
          )}
        </div>
      </section>

      {/* Quick Exploration Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Link
          to={latest ? `/degrees?stream=${latest.recommendedStream}` : '/degrees'}
          className="ss-card p-5 flex items-center justify-between gap-3 transition-transform duration-150 hover:-translate-y-0.5"
          style={{ backgroundColor: 'var(--surface-tint-primary)' }}
        >
          <div>
            <p className="font-display text-base font-bold">Matching Degrees</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {latest ? `${latest.recommendedStream} tracks` : 'Browse all streams'}
            </p>
          </div>
          <GraduationCap className="w-5 h-5 shrink-0" aria-hidden="true" />
        </Link>

        <Link
          to={latest ? `/roadmap?stream=${latest.recommendedStream}` : '/roadmap'}
          className="ss-card p-5 flex items-center justify-between gap-3 transition-transform duration-150 hover:-translate-y-0.5"
          style={{ backgroundColor: 'var(--surface-tint-accent)' }}
        >
          <div>
            <p className="font-display text-base font-bold">4-Stage Roadmap</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Class 11 to Career Launch
            </p>
          </div>
          <Map className="w-5 h-5 shrink-0" aria-hidden="true" />
        </Link>

        <Link
          to="/scholarships"
          className="ss-card p-5 flex items-center justify-between gap-3 transition-transform duration-150 hover:-translate-y-0.5"
        >
          <div>
            <p className="font-display text-base font-bold">Scholarships</p>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Central &amp; State financial aid
            </p>
          </div>
          <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
        </Link>
      </section>

      {/* Saved Quiz History */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold" style={{ color: 'var(--primary)' }}>
            Saved Assessment History
          </h2>
          <span className="text-xs font-semibold tabular-nums" style={{ color: 'var(--text-muted)' }}>
            {quizHistory.length} {quizHistory.length === 1 ? 'record' : 'records'}
          </span>
        </div>

        {quizHistory.length === 0 ? (
          <div className="ss-card p-8 text-center space-y-3">
            <p className="font-display text-lg font-bold">No assessments saved yet</p>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Take your first 2-minute career quiz to populate your dashboard.
            </p>
            <Link to="/quiz" className="ss-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm">
              <span>Start Assessment</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {quizHistory.map((item) => (
              <article
                key={item.id}
                className="ss-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="flex items-center gap-5">
                  <CircularProgress
                    value={item.matchPercentage}
                    size={64}
                    strokeWidth={6}
                    tone="primary"
                    label="Match Percentage"
                  />
                  <div className="space-y-1">
                    <p className="text-xs font-semibold tabular-nums" style={{ color: 'var(--text-subtle)' }}>
                      {new Date(item.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                    <h3 className="font-display text-xl font-bold" style={{ color: 'var(--text)' }}>
                      {item.recommendedStream} · {item.recommendedCareer}
                    </h3>
                    <p className="text-xs font-medium tabular-nums" style={{ color: 'var(--text-muted)' }}>
                      Science {item.scienceScore}% · Commerce {item.commerceScore}% · Arts {item.artsScore}%
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <Link
                    to="/result"
                    state={{ result: item }}
                    className="ss-btn-ghost px-4 py-2 text-xs font-semibold whitespace-nowrap"
                  >
                    View Breakdown
                  </Link>
                  <button
                    type="button"
                    onClick={() => downloadCareerGuidePdf(item, user)}
                    className="ss-btn-primary inline-flex items-center gap-1.5 px-4 py-2 text-xs cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>PDF Guide</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
