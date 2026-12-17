import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, MapPin, Search, Star } from 'lucide-react';
import { fetchColleges } from '../lib/api';
import { COLLEGES } from '../lib/mockData';
import { filterColleges, formatINR } from '../lib/quizEngine';
import { College, CollegeType } from '../types/api';

const TYPE_FILTERS: { id: CollegeType | 'ALL'; label: string }[] = [
  { id: 'ALL', label: 'All Types' },
  { id: 'GOVERNMENT', label: 'Government' },
  { id: 'GOVERNMENT_AIDED', label: 'Govt Aided' },
  { id: 'AUTONOMOUS', label: 'Autonomous' },
];

export function CollegesPage() {
  const [colleges, setColleges] = useState<College[]>(COLLEGES);
  const [search, setSearch] = useState('');
  const [stateFilter, setStateFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState<CollegeType | 'ALL'>('ALL');
  const [hostelOnly, setHostelOnly] = useState(false);

  useEffect(() => {
    fetchColleges().then(setColleges);
  }, []);

  const states = useMemo(
    () => Array.from(new Set(colleges.map((c) => c.state))).sort(),
    [colleges]
  );

  const filtered = useMemo(
    () =>
      filterColleges(colleges, {
        search,
        state: stateFilter,
        type: typeFilter,
        hostelOnly,
      }),
    [colleges, search, stateFilter, typeFilter, hostelOnly]
  );

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-bold" style={{ color: 'var(--primary)' }}>
          Government &amp; Autonomous Colleges
        </h1>
        <p className="text-sm sm:text-base max-w-2xl" style={{ color: 'var(--text-muted)' }}>
          Explore public, government-aided, and autonomous campuses across India with NAAC grades, NIRF ranks, minimum annual fees, and hostel availability.
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="ss-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--text-subtle)' }}
              aria-hidden="true"
            />
            <label htmlFor="college-search" className="sr-only">
              Search colleges by name, district, state, or stream
            </label>
            <input
              id="college-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, district, state, or stream..."
              className="ss-input w-full pl-10 pr-4 py-2.5 text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label htmlFor="college-state" className="sr-only">
                Filter by State
              </label>
              <select
                id="college-state"
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                className="ss-input px-3.5 py-2.5 text-sm cursor-pointer"
              >
                <option value="ALL">All States</option>
                {states.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={hostelOnly}
              onClick={() => setHostelOnly((prev) => !prev)}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              style={{
                backgroundColor: hostelOnly ? 'var(--accent)' : 'var(--background)',
                border: '1px solid var(--border-hairline)',
                color: hostelOnly ? 'var(--on-accent)' : 'var(--text)',
              }}
            >
              Hostel Available: {hostelOnly ? 'On' : 'All'}
            </button>
          </div>
        </div>

        <div
          className="flex flex-wrap items-center gap-1 p-1 rounded-xl w-fit"
          style={{ backgroundColor: 'var(--background)' }}
          role="group"
          aria-label="Filter colleges by type"
        >
          {TYPE_FILTERS.map((t) => {
            const active = typeFilter === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTypeFilter(t.id)}
                className="px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                style={{
                  backgroundColor: active ? 'var(--primary)' : 'transparent',
                  color: active ? 'var(--on-primary)' : 'var(--text-muted)',
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Count */}
      <p className="text-xs font-semibold tabular-nums" style={{ color: 'var(--text-muted)' }}>
        Showing {filtered.length} {filtered.length === 1 ? 'institution' : 'institutions'}
      </p>

      {/* College Grid */}
      {filtered.length === 0 ? (
        <div className="ss-panel p-10 text-center space-y-3">
          <p className="font-display text-xl font-bold">No colleges match these filters</p>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Try widening your state selection or turning off the Hostel filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setStateFilter('ALL');
              setTypeFilter('ALL');
              setHostelOnly(false);
            }}
            className="ss-btn-ghost px-4 py-2 text-sm cursor-pointer"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((col) => (
            <article key={col.id} className="ss-card p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold" style={{ color: 'var(--text-muted)' }}>
                    {col.type.replace('_', ' ')} · NAAC {col.naacGrade}
                  </span>
                  {col.nirfRanking !== null && (
                    <span className="font-bold tabular-nums" style={{ color: 'var(--primary)' }}>
                      NIRF #{col.nirfRanking}
                    </span>
                  )}
                </div>

                <h2 className="font-display text-xl font-bold leading-snug" style={{ color: 'var(--text)' }}>
                  {col.name}
                </h2>

                <p className="inline-flex items-center gap-1.5 text-sm" style={{ color: 'var(--text-muted)' }}>
                  <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {col.district}, {col.state}
                  </span>
                </p>

                <p className="text-xs font-medium" style={{ color: 'var(--text-subtle)' }}>
                  Streams: {col.streamsOffered.join(' · ')}
                  {col.hostelAvailable ? ' · Hostel Available' : ' · Day Campus'}
                </p>
              </div>

              <div
                className="pt-4 space-y-3"
                style={{ borderTop: '1px solid var(--border-hairline)' }}
              >
                <div className="flex items-center justify-between text-sm">
                  <div>
                    <span className="block text-xs" style={{ color: 'var(--text-subtle)' }}>
                      Annual Fees From
                    </span>
                    <span className="font-bold tabular-nums">{formatINR(col.annualFeesMin)}</span>
                  </div>
                  <div className="text-right">
                    <span className="block text-xs" style={{ color: 'var(--text-subtle)' }}>
                      Placement
                    </span>
                    <span className="inline-flex items-center gap-1 font-bold tabular-nums">
                      <Star className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} aria-hidden="true" />
                      {col.placementRating.toFixed(1)} / 5
                    </span>
                  </div>
                </div>

                <a
                  href={col.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ss-btn-ghost w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold"
                >
                  <span>Visit Official Website</span>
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
