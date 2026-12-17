import { ArrowRight, Clock, GraduationCap, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../lib/api';
import type { Degree } from '../types/api';

function formatInr(val?: number) {
  if (!val) return '—';
  return `₹${(val / 100000).toFixed(1)}L`;
}

export function DegreesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialStream = searchParams.get('stream')?.toUpperCase() || 'ALL';
  const [stream, setStream] = useState(initialStream);
  const [query, setQuery] = useState('');
  const [degrees, setDegrees] = useState<Degree[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    api
      .getDegrees(stream)
      .then(setDegrees)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load degrees'))
      .finally(() => setLoading(false));
  }, [stream]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return degrees;
    return degrees.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        (d.category && d.category.toLowerCase().includes(q)) ||
        (d.entranceExams && d.entranceExams.toLowerCase().includes(q))
    );
  }, [degrees, query]);

  const handleStreamChange = (next: string) => {
    setStream(next);
    if (next === 'ALL') setSearchParams({});
    else setSearchParams({ stream: next });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-accent">Academic Catalog</p>
          <h1 className="mt-1 text-3xl font-extrabold text-mood-2">Explore Degree Programs</h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-secondary" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search degree or exam..."
              className="bg-card rounded-xl border border-[var(--border-subtle)] py-2 pl-9 pr-4 text-sm text-mood-2 outline-none focus:border-[#FF5A36]"
            />
          </div>

          <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-card p-1">
            {['ALL', 'SCIENCE', 'COMMERCE', 'ARTS'].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => handleStreamChange(s)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  stream === s ? 'bg-[#FF5A36] text-white' : 'text-secondary hover:text-mood-2'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="bg-card h-48 animate-pulse rounded-2xl p-6" />
          ))}
        </div>
      ) : error ? (
        <div className="bg-card mt-8 rounded-2xl p-8 text-center">
          <p className="font-semibold text-accent">{error}</p>
          <p className="mt-1 text-xs text-secondary">Make sure the Spring Boot backend is running on port 8080.</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-card mt-8 rounded-2xl p-8 text-center text-sm text-secondary">
          No matching degrees found.
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((deg) => (
            <Link
              key={deg.id}
              to={`/degrees/${deg.slug}`}
              className="bg-card group flex flex-col justify-between rounded-2xl p-6 transition-all hover:-translate-y-0.5 hover:border-[#FF5A36]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-lg bg-muted-surface px-2.5 py-1 text-xs font-bold text-mood-2">
                    {deg.stream}
                  </span>
                  {deg.isNiche && (
                    <span className="bg-accent-soft rounded-lg px-2 py-0.5 text-[11px] font-bold">
                      Emerging
                    </span>
                  )}
                </div>

                <h2 className="mt-4 flex items-start gap-2 text-lg font-extrabold text-mood-2 group-hover:text-accent">
                  <GraduationCap className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                  <span>{deg.name}</span>
                </h2>

                {deg.description && (
                  <p className="mt-2 line-clamp-2 text-sm text-secondary">{deg.description}</p>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs text-secondary">
                <span className="flex items-center gap-1 font-semibold">
                  <Clock className="h-3.5 w-3.5" />
                  {deg.duration}
                </span>
                <span className="font-bold text-mood-2">
                  {formatInr(deg.minSalary)} – {formatInr(deg.maxSalary)} / yr
                </span>
                <ArrowRight className="h-4 w-4 text-accent" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
