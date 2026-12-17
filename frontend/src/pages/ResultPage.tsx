import { ArrowRight, Download, GraduationCap, RefreshCw, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import type { QuizResult } from '../types/api';

export function ResultPage() {
  const { user } = useAuth();
  const location = useLocation();
  const [downloading, setDownloading] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  const stateResult = (location.state as { result?: QuizResult } | null)?.result;
  const storedRaw = sessionStorage.getItem('ss_latest_result');
  const result: QuizResult | null =
    stateResult || (storedRaw ? (JSON.parse(storedRaw) as QuizResult) : null);

  if (!result) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-mood-2">No quiz result yet</h1>
        <p className="mt-2 text-sm text-secondary">
          Complete the 12-question assessment to see your personalized stream and career match.
        </p>
        <Link to="/quiz" className="btn-accent mt-6 inline-block rounded-xl px-6 py-3 text-sm font-bold">
          Take Career Quiz
        </Link>
      </div>
    );
  }

  const handleDownloadPdf = async () => {
    setPdfError(null);
    setDownloading(true);
    try {
      await api.downloadCareerGuidePdf();
    } catch (err) {
      setPdfError(err instanceof Error ? err.message : 'Unable to download PDF.');
    } finally {
      setDownloading(false);
    }
  };

  const bars = [
    { label: 'Science', score: result.scienceScore },
    { label: 'Commerce', score: result.commerceScore },
    { label: 'Arts', score: result.artsScore },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="bg-mood-2 rounded-3xl p-8 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#FF5A36]">
              <Sparkles className="h-3.5 w-3.5" />
              Recommended Stream
            </span>
            <h1 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
              {result.recommendedStream} Stream
            </h1>
            {result.recommendedCareer && (
              <p className="mt-1 text-base text-slate-200">
                Top Career Fit: <strong className="text-white">{result.recommendedCareer}</strong>
              </p>
            )}
          </div>

          <div className="rounded-2xl bg-[#FF5A36] px-5 py-3 text-center text-white">
            <p className="text-3xl font-extrabold">{result.matchPercentage}%</p>
            <p className="text-[11px] font-bold uppercase tracking-wider">Stream Match</p>
          </div>
        </div>

        <div className="mt-8 space-y-4">
          {bars.map((b) => {
            const isTop = b.label.toLowerCase() === result.recommendedStream.toLowerCase();
            return (
              <div key={b.label}>
                <div className="flex justify-between text-xs font-bold text-slate-200">
                  <span>{b.label}</span>
                  <span>{b.score}%</span>
                </div>
                <div className="mt-1.5 h-3 w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className={`h-full rounded-full ${isTop ? 'bg-[#FF5A36]' : 'bg-slate-300/70'}`}
                    style={{ width: `${Math.min(100, Math.max(4, b.score))}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Link
          to={`/degrees?stream=${result.recommendedStream.toUpperCase()}`}
          className="bg-card flex items-center justify-between rounded-2xl p-5 hover:border-[#FF5A36]"
        >
          <div>
            <p className="text-xs font-bold uppercase text-accent">Next Step</p>
            <p className="mt-1 font-bold text-mood-2">Explore {result.recommendedStream} Degrees</p>
          </div>
          <GraduationCap className="h-5 w-5 text-accent" />
        </Link>

        <Link
          to="/roadmap"
          className="bg-card flex items-center justify-between rounded-2xl p-5 hover:border-[#FF5A36]"
        >
          <div>
            <p className="text-xs font-bold uppercase text-accent">Plan</p>
            <p className="mt-1 font-bold text-mood-2">View Career Roadmap</p>
          </div>
          <ArrowRight className="h-5 w-5 text-accent" />
        </Link>

        <button
          type="button"
          onClick={handleDownloadPdf}
          disabled={downloading}
          className="bg-card flex items-center justify-between rounded-2xl p-5 text-left hover:border-[#FF5A36] disabled:opacity-60"
        >
          <div>
            <p className="text-xs font-bold uppercase text-accent">Export</p>
            <p className="mt-1 font-bold text-mood-2">
              {downloading ? 'Generating PDF...' : 'Download PDF Guide'}
            </p>
          </div>
          <Download className="h-5 w-5 text-accent" />
        </button>
      </div>

      {pdfError && (
        <p className="mt-3 text-center text-xs font-semibold text-accent">
          {pdfError}{' '}
          {!user && (
            <Link to="/login" className="underline">
              Sign in here
            </Link>
          )}
        </p>
      )}

      <div className="mt-8 text-center">
        <Link
          to="/quiz"
          className="inline-flex items-center gap-2 text-sm font-semibold text-secondary hover:text-accent"
        >
          <RefreshCw className="h-4 w-4" />
          Retake Assessment
        </Link>
      </div>
    </div>
  );
}
