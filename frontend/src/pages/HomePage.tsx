import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Building2,
  Calendar,
  Compass,
  FileCheck2,
  GraduationCap,
  Map,
  Plus,
} from 'lucide-react';
import { CircularProgress } from '../components/CircularProgress';
import { StreamIllustration } from '../components/StreamIllustration';
import { EXAMS, STREAM_OVERVIEW } from '../lib/mockData';

const PLATFORM_MODULES = [
  {
    index: '01',
    title: 'ML Aptitude Assessment',
    subtitle: '12 scenarios · Science, Commerce & Arts fit',
    to: '/quiz',
    actionLabel: 'Take Quiz',
    icon: Compass,
  },
  {
    index: '02',
    title: 'Govt College Directory',
    subtitle: 'IITs, NITs, AIIMS, DU, NLUs & state campuses',
    to: '/colleges',
    actionLabel: 'Browse',
    icon: Building2,
  },
  {
    index: '03',
    title: 'Degrees Explorer',
    subtitle: 'Duration, entrance exams & INR salary bands',
    to: '/degrees',
    actionLabel: 'Explore',
    icon: GraduationCap,
  },
  {
    index: '04',
    title: 'Entrance Exams',
    subtitle: 'JEE Main, NEET UG, CUET UG, CLAT & CETs',
    to: '/exams',
    actionLabel: 'Calendar',
    icon: FileCheck2,
  },
  {
    index: '05',
    title: 'Scholarships',
    subtitle: 'Central, State & Girls-only financial aid',
    to: '/scholarships',
    actionLabel: 'Find Aid',
    icon: Award,
  },
  {
    index: '06',
    title: 'Career Roadmaps',
    subtitle: '4 stages from Class 11 subjects to career launch',
    to: '/roadmap',
    actionLabel: 'Roadmaps',
    icon: Map,
  },
];

const STREAM_RINGS = [
  {
    stream: 'SCIENCE' as const,
    label: 'Science & Tech',
    percent: 54,
    tone: 'primary' as const,
    note: 'Suggested: Software Engineer · JEE / NEET',
  },
  {
    stream: 'COMMERCE' as const,
    label: 'Commerce & Finance',
    percent: 28,
    tone: 'accent' as const,
    note: 'Chartered Accountant · CUET / CA Foundation',
  },
  {
    stream: 'ARTS' as const,
    label: 'Arts & Humanities',
    percent: 18,
    tone: 'text' as const,
    note: 'Lawyer & Policy · CLAT / UCEED',
  },
];

export function HomePage() {
  return (
    <div className="space-y-8">
      {/* Top Row: Greeting + Illustrated Stream Cards (DoDo-inspired top deck) */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <div className="xl:col-span-5 flex flex-col justify-between gap-5 py-1">
          <div className="space-y-3">
            <p className="text-xs font-semibold tracking-wide" style={{ color: 'var(--text-muted)' }}>
              For Indian Class 10th &amp; 12th Students
            </p>
            <h1
              className="font-display font-bold tracking-tight leading-[1.08]"
              style={{ fontSize: 'clamp(2rem, 3.3vw, 2.85rem)', color: 'var(--text)' }}
            >
              Choose your{' '}
              <span style={{ color: 'var(--primary)' }}>stream</span> &amp; career today.
            </h1>
            <p className="text-sm sm:text-base leading-relaxed max-w-md" style={{ color: 'var(--text-muted)' }}>
              Pair aptitude scoring with verified Indian data on government colleges, degrees, exams, and scholarships.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/quiz"
              className="ss-btn-primary inline-flex items-center gap-2 px-5 py-3 text-sm whitespace-nowrap shrink-0"
            >
              <span>Take 2-Min Career Quiz</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/colleges"
              className="ss-btn-ghost inline-flex items-center gap-2 px-5 py-3 text-sm whitespace-nowrap shrink-0"
            >
              <span>Explore Govt Colleges</span>
            </Link>
          </div>
        </div>

        {/* Stream & Quiz Mini-Cards Strip */}
        <div className="xl:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-3.5 items-stretch">
          <Link
            to="/quiz"
            className="ss-card p-4 flex flex-col items-center justify-center gap-3 text-center transition-transform duration-150 hover:-translate-y-0.5"
            style={{ backgroundColor: 'var(--surface-tint-primary)' }}
          >
            <span
              className="w-10 h-10 rounded-xl inline-flex items-center justify-center"
              style={{ backgroundColor: 'var(--primary)', color: 'var(--on-primary)' }}
            >
              <Plus className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <p className="font-display text-sm font-bold" style={{ color: 'var(--text)' }}>
                Start Quiz
              </p>
              <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                12 questions
              </p>
            </div>
          </Link>

          {STREAM_OVERVIEW.map((item) => (
            <Link
              key={item.stream}
              to={`/roadmap?stream=${item.stream}`}
              className="ss-card p-4 flex flex-col justify-between gap-3 transition-transform duration-150 hover:-translate-y-0.5"
            >
              <StreamIllustration stream={item.stream} />
              <div>
                <p className="font-display text-sm font-bold leading-tight" style={{ color: 'var(--text)' }}>
                  {item.title.split(' ')[0]}
                </p>
                <p className="text-[11px] mt-0.5 truncate" style={{ color: 'var(--text-muted)' }}>
                  {item.exams.slice(0, 2).join(' · ')}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Middle Row: Sample Assessment Result Gauges (3-column DoDo metric strip) */}
      <section aria-label="Sample Assessment Result Preview" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            Sample Assessment Result · Suggested Career: Software Engineer (89% Match)
          </p>
          <Link to="/quiz" className="text-xs font-semibold hover:underline" style={{ color: 'var(--primary)' }}>
            Try live quiz →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {STREAM_RINGS.map((ring) => (
            <div key={ring.stream} className="ss-card p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <CircularProgress
                  value={ring.percent}
                  size={58}
                  strokeWidth={5.5}
                  tone={ring.tone}
                  label={ring.label}
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold" style={{ color: 'var(--text-subtle)' }}>
                    {ring.stream}
                  </p>
                  <h2 className="font-display text-base font-bold truncate" style={{ color: 'var(--text)' }}>
                    {ring.label}
                  </h2>
                  <p className="text-xs truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>
                    {ring.note}
                  </p>
                </div>
              </div>

              <Link
                to={`/degrees?stream=${ring.stream}`}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-opacity hover:opacity-85"
                style={{
                  backgroundColor:
                    ring.tone === 'accent' ? 'var(--accent)' : 'var(--surface-tint-primary)',
                  color: ring.tone === 'accent' ? 'var(--on-accent)' : 'var(--text)',
                }}
              >
                Explore
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Lower Asymmetric Workspace Split: Action Cards + Modules List (Left) | Exam Calendar + Aid (Right) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 Columns */}
        <div className="lg:col-span-7 space-y-6">
          {/* Contrast Feature Pair (DoDo To-do pair adapted to StreamSmart actions) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div
              className="rounded-2xl p-6 flex flex-col justify-between gap-5"
              style={{
                backgroundColor: 'var(--inverted-bg)',
                color: 'var(--inverted-text)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <div className="space-y-2">
                <span className="text-[11px] font-semibold opacity-75">Recommended First Step</span>
                <h2 className="font-display text-lg font-bold leading-snug">
                  Discover your Science, Commerce, or Arts fit in 2 minutes
                </h2>
              </div>
              <div className="flex items-center justify-between gap-3">
                <Link
                  to="/quiz"
                  className="ss-btn-accent px-4 py-2 text-xs whitespace-nowrap"
                >
                  Start Assessment
                </Link>
                <span className="text-xs opacity-75 tabular-nums">12 questions</span>
              </div>
            </div>

            <div className="ss-card p-6 flex flex-col justify-between gap-5">
              <div className="space-y-2">
                <span className="text-[11px] font-semibold" style={{ color: 'var(--text-muted)' }}>
                  Verified Indian Campuses
                </span>
                <h2 className="font-display text-lg font-bold leading-snug" style={{ color: 'var(--text)' }}>
                  Filter Government &amp; Autonomous colleges by state, fees &amp; hostel
                </h2>
              </div>
              <div className="flex items-center justify-between gap-3">
                <Link
                  to="/colleges"
                  className="px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap"
                  style={{
                    backgroundColor: 'var(--surface-tint-primary)',
                    color: 'var(--text)',
                  }}
                >
                  Open Directory
                </Link>
                <span className="text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
                  NIRF &amp; NAAC
                </span>
              </div>
            </div>
          </div>

          {/* 6 Platform Modules List (DoDo "My assignments" structured row pattern) */}
          <div className="ss-panel p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold" style={{ color: 'var(--text)' }}>
                Platform Modules
              </h2>
              <span className="text-xs font-semibold tabular-nums" style={{ color: 'var(--text-muted)' }}>
                6 tools ready
              </span>
            </div>

            <div className="divide-y" style={{ borderColor: 'var(--border-hairline)' }}>
              {PLATFORM_MODULES.map((mod) => {
                const Icon = mod.icon;
                return (
                  <Link
                    key={mod.title}
                    to={mod.to}
                    className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-4 group"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className="w-9 h-9 rounded-xl inline-flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: 'var(--surface-tint-primary)',
                          color: 'var(--text)',
                        }}
                      >
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold truncate group-hover:underline" style={{ color: 'var(--text)' }}>
                          {mod.index}. {mod.title}
                        </p>
                        <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                          {mod.subtitle}
                        </p>
                      </div>
                    </div>

                    <span
                      className="text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1"
                      style={{ color: 'var(--primary)' }}
                    >
                      <span>{mod.actionLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 5 Columns: Exam Calendar + Scholarship Spotlight */}
        <div className="lg:col-span-5 space-y-5">
          {/* Entrance Exams Schedule Card */}
          <div className="ss-panel p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold" style={{ color: 'var(--text)' }}>
                Key Entrance Calendar
              </h2>
              <Link to="/exams" className="text-xs font-semibold hover:underline" style={{ color: 'var(--primary)' }}>
                All exams →
              </Link>
            </div>

            <div className="space-y-3">
              {EXAMS.slice(0, 4).map((ex, idx) => (
                <Link
                  key={ex.id}
                  to="/exams"
                  className="flex items-center justify-between gap-3 p-3 rounded-xl transition-colors"
                  style={{ backgroundColor: 'var(--surface-elevated)', border: '1px solid var(--border-hairline)' }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="w-9 h-9 rounded-xl inline-flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor:
                          idx % 2 === 0 ? 'var(--surface-tint-primary)' : 'var(--surface-tint-accent)',
                        color: 'var(--text)',
                      }}
                    >
                      <Calendar className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold truncate" style={{ color: 'var(--text)' }}>
                        {ex.shortName}
                      </p>
                      <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                        {ex.examDate} · {ex.streamsApplicable.join('/')}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold shrink-0" style={{ color: 'var(--text-subtle)' }}>
                    {ex.examLevel}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Scholarship Spotlight Card */}
          <div className="ss-panel p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold" style={{ color: 'var(--text)' }}>
                Scholarships Spotlight
              </h2>
              <Link
                to="/scholarships"
                className="text-xs font-semibold hover:underline"
                style={{ color: 'var(--primary)' }}
              >
                View all
              </Link>
            </div>

            <div
              className="p-4 rounded-xl space-y-2"
              style={{ backgroundColor: 'var(--surface-tint-accent)' }}
            >
              <p className="text-xs font-semibold" style={{ color: 'var(--text)' }}>
                INSPIRE SHE · Up to ₹80,000 / year
              </p>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                For top 1% Class 12 board students pursuing B.Sc / B.S. / Integrated M.Sc in Basic Sciences.
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                Includes Girls-Only &amp; State grants
              </span>
              <Link to="/scholarships" className="ss-btn-primary px-4 py-2 text-xs whitespace-nowrap">
                Explore Aid
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
