import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import { fetchScholarships } from '../lib/api';
import { SCHOLARSHIPS } from '../lib/mockData';
import { filterScholarships, formatINR } from '../lib/quizEngine';
import { Scholarship, ScholarshipScope } from '../types/api';

const SCOPE_FILTERS: { id: ScholarshipScope | 'ALL'; label: string }[] = [
  { id: 'ALL', label: 'All Scopes' },
  { id: 'CENTRAL', label: 'Central Govt' },
  { id: 'STATE', label: 'State Govt' },
];

export function ScholarshipsPage() {
  const [scholarships, setScholarships] = useState<Scholarship[]>(SCHOLARSHIPS);
  const [search, setSearch] = useState('');
  const [scope, setScope] = useState<ScholarshipScope | 'ALL'>('ALL');
  const [girlsOnly, setGirlsOnly] = useState(false);

  useEffect(() => {
    fetchScholarships().then(setScholarships);
  }, []);

  const filtered = useMemo(
    () => filterScholarships(scholarships, { search, scope, girlsOnly }),
    [scholarships, search, scope, girlsOnly]
  );

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-bold" style={{ color: 'var(--primary)' }}>
          Scholarships &amp; Financial Aid
        </h1>
        <p className="text-sm sm:text-base max-w-2xl" style={{ color: 'var(--text-muted)' }}>
          Verified central and state government scholarships supporting Indian Class 10th, 12th, and undergraduate students.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="ss-card p-4 sm:p-5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--text-subtle)' }}
            aria-hidden="true"
          />
          <label htmlFor="scholarship-search" className="sr-only">
            Search scholarships
          </label>
          <input
            id="scholarship-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search scholarship name, ministry, or type..."
            className="ss-input w-full pl-10 pr-4 py-2.5 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div
            className="flex items-center gap-1 p-1 rounded-xl"
            style={{ backgroundColor: 'var(--background)' }}
            role="group"
            aria-label="Filter scholarships by scope"
          >
            {SCOPE_FILTERS.map((item) => {
              const active = scope === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setScope(item.id)}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--primary)' : 'transparent',
                    color: active ? 'var(--on-primary)' : 'var(--text-muted)',
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={girlsOnly}
            onClick={() => setGirlsOnly((prev) => !prev)}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
            style={{
              backgroundColor: girlsOnly ? 'var(--accent)' : 'var(--background)',
              border: '1px solid var(--border-hairline)',
              color: girlsOnly ? 'var(--on-accent)' : 'var(--text)',
            }}
          >
            Girls Only: {girlsOnly ? 'Yes' : 'All'}
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="ss-panel p-10 text-center space-y-3">
          <p className="font-display text-xl font-bold">No scholarships match your filters</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setScope('ALL');
              setGirlsOnly(false);
            }}
            className="ss-btn-ghost px-4 py-2 text-sm cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((sch) => (
            <article key={sch.id} className="ss-card p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span
                    className="px-2.5 py-0.5 rounded-md font-semibold"
                    style={{
                      backgroundColor:
                        sch.scope === 'CENTRAL'
                          ? 'var(--surface-tint-primary)'
                          : 'var(--surface-tint-accent)',
                      color: 'var(--text)',
                    }}
                  >
                    {sch.scope}
                  </span>
                  <span className="font-medium" style={{ color: 'var(--text-muted)' }}>
                    {sch.scholarshipType}
                  </span>
                </div>

                <h2 className="font-display text-xl font-bold leading-snug" style={{ color: 'var(--text)' }}>
                  {sch.name}
                </h2>
                <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                  Provided by {sch.providedBy}
                </p>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {sch.eligibilityNote}
                </p>
              </div>

              <div
                className="pt-4 space-y-3"
                style={{ borderTop: '1px solid var(--border-hairline)' }}
              >
                <div className="flex items-center justify-between text-sm">
                  <div>
                    <span className="block text-xs" style={{ color: 'var(--text-subtle)' }}>
                      Support / Year
                    </span>
                    <span className="font-bold tabular-nums">{formatINR(sch.amountPerYear)}</span>
                  </div>
                  <div className="text-right">
                    <span className="block text-xs" style={{ color: 'var(--text-subtle)' }}>
                      Eligible Streams
                    </span>
                    <span className="text-xs font-semibold">{sch.eligibleStreams.join(', ')}</span>
                  </div>
                </div>

                <a
                  href={sch.officialLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ss-btn-ghost w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold"
                >
                  <span>Apply / Official Link</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
