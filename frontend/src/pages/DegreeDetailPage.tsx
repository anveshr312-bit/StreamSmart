import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Building2, FileCheck2 } from 'lucide-react';
import { fetchDegreeBySlug } from '../lib/api';
import { DEGREES } from '../lib/mockData';
import { formatINRRange } from '../lib/quizEngine';
import { Degree } from '../types/api';

export function DegreeDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [degree, setDegree] = useState<Degree | null>(() =>
    DEGREES.find((d) => d.slug === slug) || null
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) {
      setLoading(false);
      return;
    }
    fetchDegreeBySlug(slug)
      .then((d) => setDegree(d))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading && !degree) {
    return (
      <div className="ss-panel p-10 text-center text-sm" style={{ color: 'var(--text-muted)' }}>
        Loading degree details...
      </div>
    );
  }

  if (!degree) {
    return (
      <div className="max-w-2xl mx-auto ss-panel p-10 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">Degree Not Found</h1>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          The programme you requested is not in our current directory.
        </p>
        <Link to="/degrees" className="ss-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm">
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Degrees</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <Link
        to="/degrees"
        className="inline-flex items-center gap-2 text-sm font-semibold hover:underline"
        style={{ color: 'var(--text-muted)' }}
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>Back to Degrees Explorer</span>
      </Link>

      <section className="ss-panel p-7 sm:p-10 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            {degree.stream} · {degree.category} · {degree.duration}
          </p>
          {degree.isNiche && (
            <span
              className="px-2.5 py-1 rounded-lg text-xs font-semibold"
              style={{ backgroundColor: 'var(--surface-tint-accent)', color: 'var(--text)' }}
            >
              Emerging Track
            </span>
          )}
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-bold" style={{ color: 'var(--primary)' }}>
          {degree.name}
        </h1>

        <p className="text-base leading-relaxed" style={{ color: 'var(--text)' }}>
          {degree.fullDescription}
        </p>

        {/* Key Specs Grid */}
        <div
          className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-6"
          style={{ borderTop: '1px solid var(--border-hairline)' }}
        >
          <div className="space-y-1">
            <p className="text-xs font-semibold" style={{ color: 'var(--text-subtle)' }}>
              Duration
            </p>
            <p className="text-base font-bold">{degree.duration}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold" style={{ color: 'var(--text-subtle)' }}>
              Salary Range (INR)
            </p>
            <p className="text-base font-bold tabular-nums">
              {formatINRRange(degree.minSalary, degree.maxSalary)}
            </p>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold" style={{ color: 'var(--text-subtle)' }}>
              Entrance Exams
            </p>
            <p className="text-base font-bold">{degree.entranceExams.join(', ')}</p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="ss-card p-6 sm:p-7 space-y-3">
          <h2 className="font-display text-xl font-bold">Eligibility Criteria</h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            {degree.eligibility}
          </p>
        </section>

        <section className="ss-card p-6 sm:p-7 space-y-3">
          <h2 className="font-display text-xl font-bold">Top Career Roles</h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            {degree.topCareerRoles.join(' · ')}
          </p>
        </section>
      </div>

      {/* Links to Colleges & Exams */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Link
          to="/colleges"
          className="ss-card p-6 flex items-center justify-between gap-4 transition-transform duration-150 hover:-translate-y-0.5"
          style={{ backgroundColor: 'var(--surface-tint-primary)' }}
        >
          <div className="space-y-1">
            <p className="font-display text-lg font-bold">Browse Eligible Colleges</p>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Filter government &amp; autonomous institutions offering {degree.stream.toLowerCase()} programmes
            </p>
          </div>
          <Building2 className="w-6 h-6 shrink-0" aria-hidden="true" />
        </Link>

        <Link
          to="/exams"
          className="ss-card p-6 flex items-center justify-between gap-4 transition-transform duration-150 hover:-translate-y-0.5"
          style={{ backgroundColor: 'var(--surface-tint-accent)' }}
        >
          <div className="space-y-1">
            <p className="font-display text-lg font-bold">Explore Entrance Exams</p>
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Check dates &amp; portals for {degree.entranceExams[0]} and backups
            </p>
          </div>
          <div className="inline-flex items-center gap-1 shrink-0">
            <FileCheck2 className="w-6 h-6" aria-hidden="true" />
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </div>
        </Link>
      </section>
    </div>
  );
}
