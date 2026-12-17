import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Download, GraduationCap, Map, RotateCcw } from 'lucide-react';
import { CircularProgress } from '../components/CircularProgress';
import { useAuth } from '../context/AuthContext';
import { getLatestQuizResult } from '../lib/api';
import { downloadCareerGuidePdf } from '../lib/pdfGuide';
import { QuizResult } from '../types/api';

export function ResultPage() {
  const location = useLocation();
  const { user, latestResult } = useAuth();
  const stateResult = (location.state as { result?: QuizResult } | null)?.result;
  const result = stateResult || latestResult || getLatestQuizResult();

  if (!result) {
    return (
      <div className="max-w-2xl mx-auto ss-panel p-8 sm:p-10 text-center space-y-5">
        <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--primary)' }}>
          No Assessment Result Yet
        </h1>
        <p className="text-base leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          Complete the 12-question StreamSmart quiz to see your personalised stream match, career fit, and roadmap.
        </p>
        <div className="pt-2">
          <Link to="/quiz" className="ss-btn-primary inline-flex items-center gap-2 px-6 py-3.5 text-sm">
            <span>Take Career Quiz</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    );
  }

  const scores = [
    { label: 'Science & Technology', value: result.scienceScore, color: 'var(--primary)' },
    { label: 'Commerce & Finance', value: result.commerceScore, color: 'var(--accent)' },
    { label: 'Arts & Humanities', value: result.artsScore, color: 'var(--text)' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Main Result Banner */}
      <section className="ss-panel p-7 sm:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-8 space-y-3">
          <p className="text-xs font-semibold tracking-wide" style={{ color: 'var(--text-muted)' }}>
            Your StreamSmart Recommendation
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold" style={{ color: 'var(--primary)' }}>
            {result.recommendedStream} Stream
          </h1>
          <p className="text-lg font-semibold" style={{ color: 'var(--text)' }}>
            Best-Fit Career: {result.recommendedCareer}
          </p>
          <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            {result.rationale}
          </p>
        </div>

        <div
          className="md:col-span-4 flex flex-col items-center justify-center p-6 rounded-2xl"
          style={{ backgroundColor: 'var(--surface-tint-primary)' }}
        >
          <CircularProgress
            value={result.matchPercentage}
            size={104}
            strokeWidth={8}
            tone="primary"
            label="Match Percentage"
          />
          <p className="mt-3 text-sm font-semibold tabular-nums" style={{ color: 'var(--text)' }}>
            {result.matchPercentage}% Profile Match
          </p>
          <p className="text-xs mt-1" style={{ color: 'var(--text-subtle)' }}>
            Based on 12 responses
          </p>
        </div>
      </section>

      {/* Score Breakdown */}
      <section className="ss-card p-7 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold" style={{ color: 'var(--text)' }}>
            Stream Aptitude Breakdown
          </h2>
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            Suggested Exams: {result.suggestedExams.join(' · ')}
          </p>
        </div>

        <div className="space-y-4">
          {scores.map((row) => (
            <div key={row.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-semibold">{row.label}</span>
                <span className="font-bold tabular-nums">{row.value}%</span>
              </div>
              <div className="h-3 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--surface-tint-soft)' }}>
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${row.value}%`, backgroundColor: row.color }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Action Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Link
          to={`/degrees?stream=${result.recommendedStream}`}
          className="ss-card p-6 flex items-center justify-between gap-4 transition-transform duration-150 hover:-translate-y-0.5"
          style={{ backgroundColor: 'var(--surface-tint-primary)' }}
        >
          <div className="space-y-1">
            <p className="font-display text-lg font-bold" style={{ color: 'var(--text)' }}>
              Explore Matching Degrees
            </p>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Filter {result.recommendedStream.toLowerCase()} programmes &amp; salary ranges
            </p>
          </div>
          <GraduationCap className="w-6 h-6 shrink-0" style={{ color: 'var(--text)' }} aria-hidden="true" />
        </Link>

        <Link
          to={`/roadmap?stream=${result.recommendedStream}`}
          className="ss-card p-6 flex items-center justify-between gap-4 transition-transform duration-150 hover:-translate-y-0.5"
          style={{ backgroundColor: 'var(--surface-tint-accent)' }}
        >
          <div className="space-y-1">
            <p className="font-display text-lg font-bold" style={{ color: 'var(--text)' }}>
              View Career Roadmap
            </p>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              See your 4-stage plan from Class 11 to Career Launch
            </p>
          </div>
          <Map className="w-6 h-6 shrink-0" style={{ color: 'var(--text)' }} aria-hidden="true" />
        </Link>

        <button
          type="button"
          onClick={() => downloadCareerGuidePdf(result, user)}
          className="ss-card p-6 flex items-center justify-between gap-4 text-left cursor-pointer transition-transform duration-150 hover:-translate-y-0.5"
        >
          <div className="space-y-1">
            <p className="font-display text-lg font-bold" style={{ color: 'var(--text)' }}>
              Download PDF Career Guide
            </p>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Save your personalised stream summary &amp; 4-stage checklist
            </p>
          </div>
          <Download className="w-6 h-6 shrink-0" style={{ color: 'var(--primary)' }} aria-hidden="true" />
        </button>

        <Link
          to="/quiz"
          className="ss-card p-6 flex items-center justify-between gap-4 transition-transform duration-150 hover:-translate-y-0.5"
        >
          <div className="space-y-1">
            <p className="font-display text-lg font-bold" style={{ color: 'var(--text)' }}>
              Retake Assessment
            </p>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Re-run the 12 questions with updated interests
            </p>
          </div>
          <RotateCcw className="w-6 h-6 shrink-0" style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
