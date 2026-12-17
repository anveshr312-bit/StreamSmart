import { CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

type StreamKey = 'SCIENCE' | 'COMMERCE' | 'ARTS';

const ROADMAPS: Record<
  StreamKey,
  {
    title: string;
    subtitle: string;
    steps: { stage: string; title: string; details: string; skills: string[] }[];
  }
> = {
  SCIENCE: {
    title: 'Science & Technology Roadmap',
    subtitle: 'PCM / PCB track from Class 11th to Engineering, Medicine, and Research.',
    steps: [
      {
        stage: 'Stage 1 — Class 11th & 12th',
        title: 'Choose PCM, PCB, or PCMB',
        details: 'Build strong fundamentals in NCERT Physics, Chemistry, Mathematics / Biology.',
        skills: ['Problem Solving', 'Calculus', 'Python / Lab Basics'],
      },
      {
        stage: 'Stage 2 — Entrance Exams',
        title: 'Target National & State Tests',
        details: 'Appear for JEE Main/Advanced (Engineering), NEET UG (Medicine), BITSAT, or CUET.',
        skills: ['Mock Tests', 'Time Management', 'Conceptual Accuracy'],
      },
      {
        stage: 'Stage 3 — Undergraduate Degree',
        title: 'B.Tech / MBBS / B.Sc (Hons)',
        details: 'Join IITs, NITs, AIIMS, or state government colleges for 3–5.5 years.',
        skills: ['Data Structures', 'Clinical / Lab Practice', 'Internships'],
      },
      {
        stage: 'Stage 4 — Career Launch',
        title: 'Software Engineer, Doctor, Data Scientist',
        details: 'Enter high-growth tech, healthcare, or R&D roles with strong salary progression.',
        skills: ['System Design', 'Specialization', 'Portfolio Projects'],
      },
    ],
  },
  COMMERCE: {
    title: 'Commerce & Management Roadmap',
    subtitle: 'Accountancy, Economics, and Business track toward CA, Finance, and Startups.',
    steps: [
      {
        stage: 'Stage 1 — Class 11th & 12th',
        title: 'Accountancy, Business Studies & Economics',
        details: 'Keep Mathematics or Applied Maths open for top Economics & Finance degrees.',
        skills: ['Financial Literacy', 'Excel', 'Analytical Reasoning'],
      },
      {
        stage: 'Stage 2 — Entrance Exams',
        title: 'CUET, IPMAT & CA Foundation',
        details: 'Qualify CUET for DU/central universities, IPMAT for IIMs, or start CA Foundation.',
        skills: ['Quantitative Aptitude', 'Verbal Ability', 'Data Interpretation'],
      },
      {
        stage: 'Stage 3 — Undergraduate Degree',
        title: 'B.Com (Hons), BBA, BMS, or BA Economics',
        details: 'Pair your degree with CA/CS/CFA levels or business analytics certifications.',
        skills: ['Financial Modeling', 'Taxation', 'Marketing Analytics'],
      },
      {
        stage: 'Stage 4 — Career Launch',
        title: 'Chartered Accountant, Investment Banker, Analyst',
        details: 'Work in Big-4 firms, banks, consulting, or launch your own venture.',
        skills: ['Valuation', 'Leadership', 'Strategic Planning'],
      },
    ],
  },
  ARTS: {
    title: 'Arts, Law & Design Roadmap',
    subtitle: 'Humanities track leading to Law, Civil Services, Psychology, Media, and Design.',
    steps: [
      {
        stage: 'Stage 1 — Class 11th & 12th',
        title: 'Political Science, History, Psychology, or Fine Arts',
        details: 'Develop reading comprehension, critical writing, and creative portfolio habits.',
        skills: ['Critical Writing', 'Public Speaking', 'Visual Thinking'],
      },
      {
        stage: 'Stage 2 — Entrance Exams',
        title: 'CLAT, CUET, NID / NIFT',
        details: 'Target NLUs via CLAT, central universities via CUET, or design institutes via NID.',
        skills: ['Legal Reasoning', 'Current Affairs', 'Sketching / Portfolio'],
      },
      {
        stage: 'Stage 3 — Undergraduate Degree',
        title: 'BA LLB, BA (Hons) Psychology, B.Des, BJMC',
        details: 'Engage in moot courts, field research, studio critiques, and media internships.',
        skills: ['Research Methods', 'UI/UX Tools', 'Advocacy'],
      },
      {
        stage: 'Stage 4 — Career Launch',
        title: 'Lawyer, Psychologist, Designer, Civil Servant',
        details: 'Build high-impact careers in law firms, policy think tanks, studios, or UPSC.',
        skills: ['Domain Mastery', 'Communication', 'Ethics'],
      },
    ],
  },
};

export function RoadmapPage() {
  const [stream, setStream] = useState<StreamKey>('SCIENCE');
  const current = ROADMAPS[stream];

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-accent">Structured Pathways</p>
          <h1 className="mt-1 text-3xl font-extrabold text-mood-2">Career Roadmaps</h1>
        </div>
        <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-card p-1">
          {(['SCIENCE', 'COMMERCE', 'ARTS'] as StreamKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setStream(key)}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
                stream === key ? 'bg-[#FF5A36] text-white' : 'text-secondary hover:text-mood-2'
              }`}
            >
              {key}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-card mt-8 rounded-3xl p-6 sm:p-8">
        <h2 className="text-2xl font-extrabold text-mood-2">{current.title}</h2>
        <p className="mt-1 text-sm text-secondary">{current.subtitle}</p>

        <div className="mt-8 space-y-6">
          {current.steps.map((step, i) => (
            <div
              key={step.stage}
              className="relative rounded-2xl border border-[var(--border-subtle)] bg-mood-1 p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-accent">
                  {step.stage}
                </span>
                <span className="rounded-full bg-[#131D47] px-2.5 py-0.5 text-xs font-bold text-white">
                  Step {i + 1}
                </span>
              </div>
              <h3 className="mt-2 text-lg font-bold text-mood-2">{step.title}</h3>
              <p className="mt-1 text-sm text-secondary">{step.details}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {step.skills.map((sk) => (
                  <span
                    key={sk}
                    className="inline-flex items-center gap-1 rounded-lg bg-card px-2.5 py-1 text-xs font-semibold text-mood-2"
                  >
                    <CheckCircle2 className="h-3 w-3 text-accent" />
                    {sk}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link to={`/degrees?stream=${stream}`} className="btn-accent rounded-xl px-5 py-2.5 text-sm font-bold">
            View {stream} Degrees
          </Link>
          <Link
            to="/colleges"
            className="rounded-xl border border-[var(--border-subtle)] bg-card px-5 py-2.5 text-sm font-bold text-mood-2 hover:bg-muted-surface"
          >
            Find Colleges
          </Link>
        </div>
      </div>
    </div>
  );
}
