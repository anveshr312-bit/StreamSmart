import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  Compass,
  FileText,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';

const STREAMS = [
  {
    name: 'Science',
    tag: 'PCM / PCB',
    desc: 'Engineering, Medicine, Data Science, Architecture, and pure research pathways.',
    careers: ['Software Engineer', 'Data Scientist', 'Physician', 'Civil Engineer'],
    exams: 'JEE Main, NEET UG, BITSAT, IAT',
  },
  {
    name: 'Commerce',
    tag: 'Finance & Biz',
    desc: 'Chartered Accountancy, Investment Banking, Management, Economics, and Startups.',
    careers: ['Chartered Accountant', 'Investment Banker', 'Business Analyst', 'Entrepreneur'],
    exams: 'CUET, CA Foundation, IPMAT, CLAT',
  },
  {
    name: 'Arts & Humanities',
    tag: 'Law, Design & Policy',
    desc: 'Law, Civil Services, Psychology, Journalism, UI/UX Design, and Liberal Arts.',
    careers: ['Lawyer', 'Psychologist', 'Graphic Designer', 'Journalist'],
    exams: 'CLAT, CUET, NID, NIFT, UPSC',
  },
];

const MODULES = [
  {
    icon: Sparkles,
    title: 'ML Aptitude Assessment',
    desc: '12-question assessment powered by Random Forest models predicting stream fit and career match.',
    to: '/quiz',
  },
  {
    icon: Building2,
    title: 'Govt College Directory',
    desc: 'Filter government & autonomous colleges by state, NIRF rank, NAAC grade, hostel, and fees.',
    to: '/colleges',
  },
  {
    icon: GraduationCap,
    title: 'Degree Explorer',
    desc: 'Compare undergraduate degrees with eligibility, duration, entrance exams, and salary ranges.',
    to: '/degrees',
  },
  {
    icon: FileText,
    title: 'Entrance Exams',
    desc: 'Track national, state, and university entrance exams with application timelines and modes.',
    to: '/exams',
  },
  {
    icon: Award,
    title: 'Scholarships',
    desc: 'Discover central and state scholarships filtered by stream, gender, and family income.',
    to: '/scholarships',
  },
  {
    icon: BookOpen,
    title: 'Career Roadmaps',
    desc: 'Step-by-step Class 10th to graduation milestones with clear skill and certification paths.',
    to: '/roadmap',
  },
];

export function HomePage() {
  return (
    <div>
      {/* Layered Asymmetric Hero */}
      <section className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-mood-1 py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <span className="bg-accent-soft inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider">
              <Compass className="h-3.5 w-3.5" />
              Class 10th &amp; 12th Career Advisor
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-mood-2 sm:text-5xl lg:text-6xl">
              Your future isn&apos;t a guess.{' '}
              <span className="font-serif-display italic font-normal text-accent">
                It&apos;s a direction.
              </span>
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-secondary sm:text-lg">
              StreamSmart combines a Random Forest career quiz, verified government college
              data, entrance exam timelines, and Marg AI counseling into one student-first
              platform.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/quiz"
                className="btn-accent inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold shadow-md"
              >
                Take 2-Min Career Quiz
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/colleges"
                className="bg-card inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold text-mood-2 hover:bg-muted-surface"
              >
                Explore Govt Colleges
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-6 text-xs font-semibold text-secondary">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-accent" />
                ML-Powered Stream Match
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-accent" />
                Govt Colleges &amp; Scholarships
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-accent" />
                PDF Career Guide Export
              </span>
            </div>
          </div>

          {/* Right Hero Card: Interactive Stream Match Preview */}
          <div className="lg:col-span-5">
            <div className="bg-mood-2 rounded-3xl p-6 shadow-2xl sm:p-8">
              <div className="flex items-center justify-between border-b border-white/15 pb-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    Sample Assessment Output
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-white">Science (PCM / Tech)</p>
                </div>
                <span className="rounded-xl bg-[#FF5A36] px-3 py-1.5 text-sm font-extrabold text-white">
                  88% Match
                </span>
              </div>

              <div className="mt-5 space-y-4">
                {[
                  { label: 'Science & Analytical', pct: 88, accent: true },
                  { label: 'Commerce & Strategy', pct: 54, accent: false },
                  { label: 'Arts & Communication', pct: 39, accent: false },
                ].map((bar) => (
                  <div key={bar.label}>
                    <div className="flex justify-between text-xs font-semibold text-slate-200">
                      <span>{bar.label}</span>
                      <span>{bar.pct}%</span>
                    </div>
                    <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-white/15">
                      <div
                        className={`h-full rounded-full ${
                          bar.accent ? 'bg-[#FF5A36]' : 'bg-slate-300/70'
                        }`}
                        style={{ width: `${bar.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 rounded-2xl bg-white/10 p-4 text-xs text-slate-200">
                <p className="font-bold text-white">Top Suggested Career: Software Engineer</p>
                <p className="mt-1 text-slate-300">
                  Next step: JEE Main / CUET &rarr; B.Tech Computer Science &rarr; NIT / IIIT
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Streams Overview */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-accent">Academic Streams</p>
            <h2 className="mt-1 text-3xl font-extrabold text-mood-2">
              Three streams, mapped to real careers
            </h2>
          </div>
          <Link to="/degrees" className="text-sm font-bold text-accent hover:underline">
            Browse all degrees &rarr;
          </Link>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {STREAMS.map((s) => (
            <div key={s.name} className="bg-card flex flex-col justify-between rounded-2xl p-6 shadow-sm">
              <div>
                <span className="inline-block rounded-lg bg-muted-surface px-2.5 py-1 text-xs font-bold text-mood-2">
                  {s.tag}
                </span>
                <h3 className="mt-4 text-xl font-extrabold text-mood-2">{s.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-secondary">{s.desc}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {s.careers.map((c) => (
                    <span
                      key={c}
                      className="rounded-md bg-muted-surface px-2 py-0.5 text-xs font-medium text-mood-2"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>
              <p className="mt-5 border-t border-[var(--border-subtle)] pt-3 text-xs text-secondary">
                <strong className="text-mood-2">Key Exams:</strong> {s.exams}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Platform Modules */}
      <section className="border-t border-[var(--border-subtle)] bg-muted-surface/50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-accent">
              Everything In One Place
            </p>
            <h2 className="mt-1 text-3xl font-extrabold text-mood-2">
              Built to remove career confusion
            </h2>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {MODULES.map((m) => {
              const Icon = m.icon;
              return (
                <Link
                  key={m.title}
                  to={m.to}
                  className="bg-card group rounded-2xl p-6 transition-all hover:-translate-y-0.5 hover:border-[#FF5A36]"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#131D47] text-white">
                    <Icon className="h-5 w-5 text-[#FF5A36]" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-mood-2 group-hover:text-accent">
                    {m.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-secondary">{m.desc}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
