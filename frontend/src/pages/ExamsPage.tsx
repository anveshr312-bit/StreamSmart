import { useEffect, useMemo, useState } from 'react';
import { Calendar, ExternalLink, Search } from 'lucide-react';
import { fetchExams } from '../lib/api';
import { EXAMS } from '../lib/mockData';
import { filterExams } from '../lib/quizEngine';
import { Exam, ExamLevel } from '../types/api';

const LEVEL_FILTERS: { id: ExamLevel | 'ALL'; label: string }[] = [
  { id: 'ALL', label: 'All Levels' },
  { id: 'NATIONAL', label: 'National' },
  { id: 'STATE', label: 'State' },
  { id: 'UNIVERSITY', label: 'University' },
];

export function ExamsPage() {
  const [exams, setExams] = useState<Exam[]>(EXAMS);
  const [search, setSearch] = useState('');
  const [level, setLevel] = useState<ExamLevel | 'ALL'>('ALL');

  useEffect(() => {
    fetchExams().then(setExams);
  }, []);

  const filtered = useMemo(() => filterExams(exams, search, level), [exams, search, level]);

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="font-display text-3xl sm:text-4xl font-bold" style={{ color: 'var(--primary)' }}>
          Entrance Exams Directory
        </h1>
        <p className="text-sm sm:text-base max-w-2xl" style={{ color: 'var(--text-muted)' }}>
          Key national, state, and university entrance examinations for Indian Class 12th and passed students across all streams.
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
          <label htmlFor="exam-search" className="sr-only">
            Search entrance exams
          </label>
          <input
            id="exam-search"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search exam, conducting body, or stream..."
            className="ss-input w-full pl-10 pr-4 py-2.5 text-sm"
          />
        </div>

        <div
          className="flex flex-wrap items-center gap-1 p-1 rounded-xl"
          style={{ backgroundColor: 'var(--background)' }}
          role="group"
          aria-label="Filter exams by level"
        >
          {LEVEL_FILTERS.map((item) => {
            const active = level === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setLevel(item.id)}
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

      {filtered.length === 0 ? (
        <div className="ss-panel p-10 text-center space-y-3">
          <p className="font-display text-xl font-bold">No exams matched your search</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setLevel('ALL');
            }}
            className="ss-btn-ghost px-4 py-2 text-sm cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((ex) => (
            <article key={ex.id} className="ss-card p-6 sm:p-7 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-semibold" style={{ color: 'var(--text-muted)' }}>
                    {ex.examLevel} LEVEL · {ex.streamsApplicable.join(' / ')}
                  </span>
                  <span
                    className="px-2.5 py-0.5 rounded-md font-bold"
                    style={{ backgroundColor: 'var(--surface-tint-primary)', color: 'var(--text)' }}
                  >
                    {ex.shortName}
                  </span>
                </div>

                <h2 className="font-display text-xl font-bold leading-snug" style={{ color: 'var(--text)' }}>
                  {ex.name}
                </h2>
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  Conducted by {ex.conductingBody}
                </p>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-subtle)' }}>
                  {ex.eligibilitySummary}
                </p>
              </div>

              <div
                className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                style={{ borderTop: '1px solid var(--border-hairline)' }}
              >
                <div className="flex items-center gap-2 text-xs font-medium" style={{ color: 'var(--text)' }}>
                  <Calendar className="w-4 h-4 shrink-0" style={{ color: 'var(--primary)' }} aria-hidden="true" />
                  <span>
                    {ex.examDate} · {ex.examMode}
                  </span>
                </div>

                <a
                  href={ex.officialWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ss-btn-ghost inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
                >
                  <span>Official Portal</span>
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
