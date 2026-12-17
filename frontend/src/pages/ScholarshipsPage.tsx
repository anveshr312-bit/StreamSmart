import { Award, ExternalLink, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import type { Scholarship } from '../types/api';

export function ScholarshipsPage() {
  const [items, setItems] = useState<Scholarship[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'ALL' | 'CENTRAL' | 'STATE'>('ALL');
  const [gender, setGender] = useState<'ALL' | 'GIRLS'>('ALL');

  useEffect(() => {
    api
      .getScholarships()
      .then(setItems)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load scholarships'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((s) => {
      if (scope === 'CENTRAL' && !s.isCentral) return false;
      if (scope === 'STATE' && s.isCentral) return false;
      if (gender === 'GIRLS' && s.eligibleGender !== 'GIRLS') return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        (s.providedBy && s.providedBy.toLowerCase().includes(q)) ||
        (s.eligibleStreams && s.eligibleStreams.toLowerCase().includes(q))
      );
    });
  }, [items, query, scope, gender]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-accent">Financial Aid</p>
          <h1 className="mt-1 text-3xl font-extrabold text-mood-2">Scholarships &amp; Schemes</h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-secondary" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search NSP, Medhavi, merit..."
              className="bg-card rounded-xl border border-[var(--border-subtle)] py-2 pl-9 pr-4 text-sm text-mood-2 outline-none focus:border-[#FF5A36]"
            />
          </div>

          <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-card p-1">
            {(['ALL', 'CENTRAL', 'STATE'] as const).map((sc) => (
              <button
                key={sc}
                type="button"
                onClick={() => setScope(sc)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  scope === sc ? 'bg-[#FF5A36] text-white' : 'text-secondary hover:text-mood-2'
                }`}
              >
                {sc}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setGender((g) => (g === 'ALL' ? 'GIRLS' : 'ALL'))}
            className={`rounded-xl border px-3 py-2 text-xs font-bold ${
              gender === 'GIRLS'
                ? 'border-[#FF5A36] bg-accent-soft'
                : 'border-[var(--border-subtle)] bg-card text-mood-2'
            }`}
          >
            Girls Only
          </button>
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
          {filtered.map((sc) => (
            <div key={sc.id} className="bg-card flex flex-col justify-between rounded-2xl p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-lg bg-[#131D47] px-2.5 py-1 text-[11px] font-bold text-white">
                    {sc.isCentral ? 'CENTRAL' : sc.state || 'STATE'}
                  </span>
                  <span className="rounded-lg bg-muted-surface px-2.5 py-1 text-[11px] font-bold text-mood-2">
                    {sc.scholarshipType.replace('_', ' ')}
                  </span>
                </div>

                <h2 className="mt-3 flex items-start gap-2 text-base font-extrabold text-mood-2">
                  <Award className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span>{sc.name}</span>
                </h2>

                {sc.description && (
                  <p className="mt-2 line-clamp-2 text-sm text-secondary">{sc.description}</p>
                )}

                <div className="mt-3 space-y-1 text-xs text-secondary">
                  {sc.providedBy && (
                    <p>
                      <strong className="text-mood-2">Provider:</strong> {sc.providedBy}
                    </p>
                  )}
                  {sc.eligibleStreams && (
                    <p>
                      <strong className="text-mood-2">Streams:</strong> {sc.eligibleStreams}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs">
                <span className="font-extrabold text-mood-2">
                  {sc.amountPerYear ? `₹${sc.amountPerYear.toLocaleString('en-IN')}/yr` : 'Tuition / Grant'}
                </span>
                {sc.officialLink && (
                  <a
                    href={sc.officialLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-accent hover:underline"
                  >
                    Apply <ExternalLink className="h-3 w-3" />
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
