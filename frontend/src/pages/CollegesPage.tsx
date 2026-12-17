import { Building2, ExternalLink, MapPin, Search, Star } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import type { College } from '../types/api';

export function CollegesPage() {
  const [colleges, setColleges] = useState<College[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [stateFilter, setStateFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [hostelOnly, setHostelOnly] = useState(false);

  useEffect(() => {
    api
      .getColleges()
      .then(setColleges)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load colleges'))
      .finally(() => setLoading(false));
  }, []);

  const states = useMemo(() => {
    const set = new Set(colleges.map((c) => c.state).filter(Boolean));
    return ['ALL', ...Array.from(set).sort()];
  }, [colleges]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return colleges.filter((c) => {
      if (stateFilter !== 'ALL' && c.state !== stateFilter) return false;
      if (typeFilter !== 'ALL' && c.type !== typeFilter) return false;
      if (hostelOnly && !c.hostelAvailable) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.district.toLowerCase().includes(q) ||
        c.state.toLowerCase().includes(q) ||
        (c.streamsOffered && c.streamsOffered.toLowerCase().includes(q))
      );
    });
  }, [colleges, query, stateFilter, typeFilter, hostelOnly]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-accent">Verified Directory</p>
        <h1 className="mt-1 text-3xl font-extrabold text-mood-2">
          Government &amp; Autonomous Colleges
        </h1>
      </div>

      <div className="bg-card mt-6 grid gap-3 rounded-2xl p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-secondary" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="College, district, stream..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-mood-1 py-2 pl-9 pr-3 text-sm text-mood-2 outline-none focus:border-[#FF5A36]"
          />
        </div>

        <select
          value={stateFilter}
          onChange={(e) => setStateFilter(e.target.value)}
          className="rounded-xl border border-[var(--border-subtle)] bg-mood-1 px-3 py-2 text-sm text-mood-2 outline-none focus:border-[#FF5A36]"
        >
          {states.map((s) => (
            <option key={s} value={s}>
              {s === 'ALL' ? 'All States' : s}
            </option>
          ))}
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-xl border border-[var(--border-subtle)] bg-mood-1 px-3 py-2 text-sm text-mood-2 outline-none focus:border-[#FF5A36]"
        >
          <option value="ALL">All Types</option>
          <option value="GOVERNMENT">Government</option>
          <option value="GOVERNMENT_AIDED">Govt Aided</option>
          <option value="AUTONOMOUS">Autonomous</option>
        </select>

        <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-mood-1 px-3 py-2 text-sm font-semibold text-mood-2">
          <input
            type="checkbox"
            checked={hostelOnly}
            onChange={(e) => setHostelOnly(e.target.checked)}
            className="accent-[#FF5A36]"
          />
          Hostel Available
        </label>
      </div>

      {loading ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="bg-card h-52 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <div className="bg-card mt-8 rounded-2xl p-8 text-center text-sm font-semibold text-accent">
          {error}
        </div>
      ) : (
        <>
          <p className="mt-4 text-xs font-semibold text-secondary">
            Showing {filtered.length} of {colleges.length} colleges
          </p>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((c) => (
              <div key={c.id} className="bg-card flex flex-col justify-between rounded-2xl p-6">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-lg bg-muted-surface px-2.5 py-1 text-[11px] font-bold text-mood-2">
                      {c.type.replace('_', ' ')}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {c.naacGrade && (
                        <span className="rounded-md bg-[#131D47] px-2 py-0.5 text-[11px] font-bold text-white">
                          NAAC {c.naacGrade}
                        </span>
                      )}
                      {c.nirfRanking && (
                        <span className="bg-accent-soft rounded-md px-2 py-0.5 text-[11px] font-bold">
                          NIRF #{c.nirfRanking}
                        </span>
                      )}
                    </div>
                  </div>

                  <h2 className="mt-3 flex items-start gap-2 text-base font-extrabold text-mood-2">
                    <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <span>{c.name}</span>
                  </h2>

                  <p className="mt-1.5 flex items-center gap-1 text-xs text-secondary">
                    <MapPin className="h-3.5 w-3.5" />
                    {c.district}, {c.state}
                  </p>

                  {c.streamsOffered && (
                    <p className="mt-3 text-xs text-secondary">
                      <strong className="text-mood-2">Streams:</strong> {c.streamsOffered}
                    </p>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs">
                  <span className="font-bold text-mood-2">
                    {c.annualFeesMin != null
                      ? `₹${c.annualFeesMin.toLocaleString('en-IN')}/yr`
                      : 'Govt Fee'}
                  </span>
                  {c.placementRating != null && (
                    <span className="flex items-center gap-1 font-semibold text-secondary">
                      <Star className="h-3.5 w-3.5 text-[#FF5A36]" />
                      {c.placementRating}/5
                    </span>
                  )}
                  {c.website && (
                    <a
                      href={c.website}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-bold text-accent hover:underline"
                    >
                      Visit <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
