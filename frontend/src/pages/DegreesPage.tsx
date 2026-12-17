import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { fetchDegrees } from '../lib/api';
import { DEGREES } from '../lib/mockData';
import { filterDegrees, formatINRRange } from '../lib/quizEngine';
import { Degree, Stream } from '../types/api';

const STREAM_FILTERS: { id: Stream | 'ALL'; label: string }[] = [
  { id: 'ALL', label: 'All Streams' },
  { id: 'SCIENCE', label: 'Science' },
  { id: 'COMMERCE', label: 'Commerce' },
  { id: 'ARTS', label: 'Arts' },
];

export function DegreesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryStream = searchParams.get('stream')?.toUpperCase();
  const initialStream: Stream | 'ALL' =
    queryStream === 'SCIENCE' || queryStream === 'COMMERCE' || queryStream === 'ARTS'
      ? queryStream
      : 'ALL';

  const [degrees, setDegrees] = useState<Degree[]>(DEGREES);
  const [search, setSearch] = useState('');
  const [stream, setStream] = useState<Stream | 'ALL'>(initialStream);

  useEffect(() => {
    fetchDegrees().then(setDegrees);
  }, []);

  useEffect(() => {
    if (queryStream === 'SCIENCE' || queryStream === 'COMMERCE' || queryStream === 'ARTS') {
      setStream(queryStream);
    }
  }, [queryStream]);

  const filtered = useMemo(
    () => filterDegrees(degrees, search, stream),
    [degrees, search, stream]
  );

  const handleStreamChange = (next: Stream | 'ALL') => {
    setStream(next);
    if (next === 'ALL') {
      setSearchParams({});
    } else {
      setSearchParams({ stream: next });
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-bold" style={{ color: 'var(--primary)' }}>
          Degrees Explorer
        </h1>
        <p className="text-sm sm:text-base max-w-2xl" style={{ color: 'var(--text-muted)' }}>
          Compare undergraduate degrees across Indian universities by stream, duration, entrance exam, and starting salary expectations.
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="ss-card p-4 sm:p-5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--text-subtle)' }}
            aria-hidden="true"
          />
          <label htmlFor="degree-search" className="sr-only">
            Search degrees by name, category, or entrance exam
          </label>
          <input
            id="degree-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by degree, category, or exam (e.g. CLAT, JEE)..."
            className="ss-input w-full pl-10 pr-4 py-2.5 text-sm"
          />
        </div>

        <div
          className="flex flex-wrap items-center gap-1 p-1 rounded-xl"
          style={{ backgroundColor: 'var(--background)' }}
          role="group"
          aria-label="Filter degrees by stream"
        >
          {STREAM_FILTERS.map((item) => {
            const active = stream === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleStreamChange(item.id)}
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
      </div>

      {/* Degree Grid */}
      {filtered.length === 0 ? (
        <div className="ss-panel p-10 text-center space-y-3">
          <p className="font-display text-xl font-bold">No matching degrees found</p>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            Try clearing your search keyword or switching to All Streams.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              handleStreamChange('ALL');
            }}
            className="ss-btn-ghost px-4 py-2 text-sm cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((deg) => (
            <Link
              key={deg.id}
              to={`/degrees/${deg.slug}`}
              className="ss-card p-6 flex flex-col justify-between gap-5 transition-transform duration-150 hover:-translate-y-0.5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold" style={{ color: 'var(--text-muted)' }}>
                    {deg.stream} · {deg.duration}
                  </span>
                  {deg.isNiche && (
                    <span
                      className="px-2 py-0.5 rounded-md font-semibold"
                      style={{ backgroundColor: 'var(--surface-tint-accent)', color: 'var(--text)' }}
                    >
                      Emerging
                    </span>
                  )}
                </div>

                <h2 className="font-display text-xl font-bold leading-snug" style={{ color: 'var(--text)' }}>
                  {deg.name}
                </h2>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {deg.shortDescription}
                </p>
              </div>

              <div className="space-y-3 pt-4" style={{ borderTop: '1px solid var(--border-hairline)' }}>
                <div className="flex items-center justify-between text-sm">
                  <span style={{ color: 'var(--text-subtle)' }}>Expected Salary</span>
                  <span className="font-bold tabular-nums" style={{ color: 'var(--text)' }}>
                    {formatINRRange(deg.minSalary, deg.maxSalary)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs font-semibold" style={{ color: 'var(--primary)' }}>
                  <span>Exams: {deg.entranceExams.slice(0, 2).join(', ')}</span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    <span>Details</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
