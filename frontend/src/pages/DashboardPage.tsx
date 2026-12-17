import { Download, History, Sparkles, User as UserIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import type { QuizResult } from '../types/api';

export function DashboardPage() {
  const { user, loading } = useAuth();
  const [history, setHistory] = useState<QuizResult[]>([]);
  const [fetching, setFetching] = useState(true);
  const [pdfMsg, setPdfMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    api
      .getQuizHistory()
      .then(setHistory)
      .catch(() => setHistory([]))
      .finally(() => setFetching(false));
  }, [user]);

  if (loading) {
    return <div className="mx-auto max-w-5xl px-4 py-16 text-sm text-secondary">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleDownload = async () => {
    setPdfMsg(null);
    try {
      await api.downloadCareerGuidePdf();
    } catch (err) {
      setPdfMsg(err instanceof Error ? err.message : 'PDF download failed');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="bg-mood-2 flex flex-wrap items-center justify-between gap-4 rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FF5A36] text-white">
            <UserIcon className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
              {user.currentClass.replace('_', ' ')} Student
            </p>
            <h1 className="text-2xl font-extrabold text-white">{user.fullName}</h1>
            <p className="text-xs text-slate-300">{user.email}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link to="/quiz" className="btn-accent inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold">
            <Sparkles className="h-4 w-4" />
            New Assessment
          </Link>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/20"
          >
            <Download className="h-4 w-4" />
            PDF Guide
          </button>
        </div>
      </div>

      {pdfMsg && <p className="mt-3 text-xs font-semibold text-accent">{pdfMsg}</p>}

      <div className="mt-10">
        <h2 className="flex items-center gap-2 text-xl font-extrabold text-mood-2">
          <History className="h-5 w-5 text-accent" />
          Saved Quiz History
        </h2>

        {fetching ? (
          <div className="bg-card mt-4 h-32 animate-pulse rounded-2xl" />
        ) : history.length === 0 ? (
          <div className="bg-card mt-4 rounded-2xl p-8 text-center">
            <p className="text-sm text-secondary">You haven&apos;t saved any quiz results yet.</p>
            <Link to="/quiz" className="btn-accent mt-4 inline-block rounded-xl px-5 py-2.5 text-sm font-bold">
              Take Career Quiz
            </Link>
          </div>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {history.map((item, idx) => (
              <div key={item.id ?? idx} className="bg-card rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-extrabold text-mood-2">
                    {item.recommendedStream} Stream
                  </span>
                  <span className="bg-accent-soft rounded-lg px-2.5 py-1 text-xs font-bold">
                    {item.matchPercentage}% Match
                  </span>
                </div>
                {item.recommendedCareer && (
                  <p className="mt-1 text-sm text-secondary">
                    Career Fit: <strong className="text-mood-2">{item.recommendedCareer}</strong>
                  </p>
                )}
                <div className="mt-3 flex gap-4 text-xs font-semibold text-secondary">
                  <span>Science: {item.scienceScore}%</span>
                  <span>Commerce: {item.commerceScore}%</span>
                  <span>Arts: {item.artsScore}%</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
