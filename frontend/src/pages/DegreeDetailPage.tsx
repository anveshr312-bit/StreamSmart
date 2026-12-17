import { ArrowLeft, BookOpen, CheckCircle2, Clock, IndianRupee } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../lib/api';
import type { Degree } from '../types/api';

export function DegreeDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [degree, setDegree] = useState<Degree | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    api
      .getDegreeBySlug(slug)
      .then(setDegree)
      .catch((err) => setError(err instanceof Error ? err.message : 'Degree not found'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="bg-card h-64 animate-pulse rounded-3xl" />
      </div>
    );
  }

  if (error || !degree) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <p className="text-lg font-bold text-accent">{error || 'Degree not found'}</p>
        <Link to="/degrees" className="mt-4 inline-block text-sm font-semibold text-mood-2 underline">
          Back to Degrees
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <Link
        to="/degrees"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-secondary hover:text-accent"
      >
        <ArrowLeft className="h-4 w-4" />
        All Degrees
      </Link>

      <div className="bg-card mt-5 rounded-3xl p-6 sm:p-10">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-[#131D47] px-3 py-1 text-xs font-bold text-white">
            {degree.stream}
          </span>
          {degree.category && (
            <span className="rounded-lg bg-muted-surface px-3 py-1 text-xs font-semibold text-mood-2">
              {degree.category}
            </span>
          )}
        </div>

        <h1 className="mt-4 text-3xl font-extrabold text-mood-2">{degree.name}</h1>
        {degree.description && (
          <p className="mt-3 text-base leading-relaxed text-secondary">{degree.description}</p>
        )}

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-mood-1 p-4 border border-[var(--border-subtle)]">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-secondary">
              <Clock className="h-3.5 w-3.5 text-accent" /> Duration
            </p>
            <p className="mt-1 text-lg font-extrabold text-mood-2">{degree.duration}</p>
          </div>
          <div className="rounded-2xl bg-mood-1 p-4 border border-[var(--border-subtle)]">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-secondary">
              <IndianRupee className="h-3.5 w-3.5 text-accent" /> Expected Salary
            </p>
            <p className="mt-1 text-lg font-extrabold text-mood-2">
              {degree.minSalary ? `₹${(degree.minSalary / 100000).toFixed(1)}L` : '—'} –{' '}
              {degree.maxSalary ? `₹${(degree.maxSalary / 100000).toFixed(1)}L` : '—'}
            </p>
          </div>
          <div className="rounded-2xl bg-mood-1 p-4 border border-[var(--border-subtle)]">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase text-secondary">
              <BookOpen className="h-3.5 w-3.5 text-accent" /> Entrance Exams
            </p>
            <p className="mt-1 text-sm font-bold text-mood-2">
              {degree.entranceExams || 'Merit / CUET'}
            </p>
          </div>
        </div>

        {degree.eligibility && (
          <div className="mt-8 rounded-2xl border border-[var(--border-subtle)] bg-mood-1 p-5">
            <h2 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-mood-2">
              <CheckCircle2 className="h-4 w-4 text-accent" />
              Eligibility Criteria
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-secondary">{degree.eligibility}</p>
          </div>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/colleges" className="btn-accent rounded-xl px-5 py-2.5 text-sm font-bold">
            Find Colleges Offering This Stream
          </Link>
          <Link
            to="/exams"
            className="rounded-xl border border-[var(--border-subtle)] bg-card px-5 py-2.5 text-sm font-bold text-mood-2 hover:bg-muted-surface"
          >
            Check Entrance Exams
          </Link>
        </div>
      </div>
    </div>
  );
}
