import { Calendar, ExternalLink, FileText, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import type { EntranceExam } from '../types/api';

export function ExamsPage() {
  const [exams, setExams] = useState<EntranceExam[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [level, setLevel] = useState('ALL');

  useEffect(() => {
    api
      .getExams()
      .then(setExams)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load exams'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return exams.filter((e) => {
      if (level !== 'ALL' && e.examLevel !== level) return false;
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        e.shortName.toLowerCase().includes(q) ||
        (e.streamsApplicable && e.streamsApplicable.toLowerCase().includes(q))
      );
    });
  }, [exams, query, level]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-accent">Admission Gateways</p>
          <h1 className="mt-1 text-3xl font-extrabold text-mood-2">Entrance Exams</h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-secondary" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search JEE, NEET, CUET..."
              className="bg-card rounded-xl border border-[var(--border-subtle)] py-2 pl-9 pr-4 text-sm text-mood-2 outline-none focus:border-[#FF5A36]"
            />
          </div>
          <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-card p-1">
            {['ALL', 'NATIONAL', 'STATE', 'UNIVERSITY'].map((lv) => (
              <button
                key={lv}
                type="button"
                onClick={() => setLevel(lv)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  level === lv ? 'bg-[#FF5A36] text-white' : 'text-secondary hover:text-mood-2'
                }`}
              >
                {lv}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="bg-card h-48 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <div className="bg-card mt-8 rounded-2xl p-8 text-center text-sm font-semibold text-accent">
          {error}
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((ex) => (
            <div key={ex.id} className="bg-card flex flex-col justify-between rounded-2xl p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-lg bg-[#131D47] px-2.5 py-1 text-xs font-bold text-white">
                    {ex.shortName}
                  </span>
                  <span className="rounded-lg bg-muted-surface px-2.5 py-1 text-[11px] font-bold text-mood-2">
                    {ex.examLevel}
                  </span>
                </div>

                <h2 className="mt-3 flex items-start gap-2 text-base font-extrabold text-mood-2">
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span>{ex.name}</span>
                </h2>

                {ex.description && (
                  <p className="mt-2 line-clamp-2 text-sm text-secondary">{ex.description}</p>
                )}

                <div className="mt-4 space-y-1 text-xs text-secondary">
                  {ex.conductingBody && (
                    <p>
                      <strong className="text-mood-2">Body:</strong> {ex.conductingBody}
                    </p>
                  )}
                  {ex.streamsApplicable && (
                    <p>
                      <strong className="text-mood-2">Streams:</strong> {ex.streamsApplicable}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs">
                <span className="flex items-center gap-1 font-semibold text-secondary">
                  <Calendar className="h-3.5 w-3.5 text-accent" />
                  {ex.examDate || ex.examMode || 'Annual'}
                </span>
                {ex.officialWebsite && (
                  <a
                    href={ex.officialWebsite}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-accent hover:underline"
                  >
                    Official <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
