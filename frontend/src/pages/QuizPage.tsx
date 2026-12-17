import { ArrowLeft, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import type { QuizQuestion, QuizResult } from '../types/api';

const FALLBACK_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question: 'If you were to build a new app, what would be its main focus?',
    options: [
      { text: 'Complex algorithms and software', value: 0 },
      { text: 'Beautiful user experience', value: 2 },
      { text: 'Business and profit generation', value: 3 },
      { text: 'Social impact and community', value: 5 },
    ],
  },
  {
    id: 2,
    question: 'Which subject in school feels most exciting to you?',
    options: [
      { text: 'Physics or Chemistry', value: 0 },
      { text: 'Biology and health', value: 1 },
      { text: 'Economics and finance', value: 3 },
      { text: 'Art and literature', value: 5 },
    ],
  },
  {
    id: 3,
    question: 'How do you prefer to solve a problem?',
    options: [
      { text: 'With logic and analysis', value: 0 },
      { text: 'By measuring impact and numbers', value: 3 },
      { text: 'By trying creative ideas', value: 2 },
      { text: 'By discussing with others', value: 5 },
    ],
  },
  {
    id: 4,
    question: 'What kind of work environment feels best?',
    options: [
      { text: 'A technical lab or engineering team', value: 0 },
      { text: 'A business office or finance team', value: 3 },
      { text: 'A creative studio or media room', value: 5 },
      { text: 'A research or academic setting', value: 1 },
    ],
  },
  {
    id: 5,
    question: 'What motivates you most in a career?',
    options: [
      { text: 'Building products and systems', value: 0 },
      { text: 'Earning money and leading business', value: 3 },
      { text: 'Helping people and society', value: 5 },
      { text: 'Learning new concepts and research', value: 1 },
    ],
  },
  {
    id: 6,
    question: 'Which of these tasks sounds most interesting?',
    options: [
      { text: 'Writing code or designing systems', value: 0 },
      { text: 'Analyzing financial data', value: 3 },
      { text: 'Writing stories or designing visuals', value: 5 },
      { text: 'Understanding human behavior', value: 2 },
    ],
  },
  {
    id: 7,
    question: 'How do you handle a tough challenge?',
    options: [
      { text: 'Break it down step by step', value: 0 },
      { text: 'Look at the cost and benefit', value: 3 },
      { text: 'Think outside the box', value: 5 },
      { text: 'Ask mentors and peers', value: 1 },
    ],
  },
  {
    id: 8,
    question: 'Which school project would you pick first?',
    options: [
      { text: 'Building a working science model', value: 0 },
      { text: 'Running a mini startup stall', value: 3 },
      { text: 'Creating a magazine or short film', value: 5 },
      { text: 'Conducting a community survey', value: 1 },
    ],
  },
  {
    id: 9,
    question: 'What type of content do you watch or read most?',
    options: [
      { text: 'Tech, space, or science explainers', value: 0 },
      { text: 'Startups, markets, and investing', value: 3 },
      { text: 'Design, history, or cinema', value: 5 },
      { text: 'Health, psychology, or nature', value: 1 },
    ],
  },
  {
    id: 10,
    question: 'In a team project, which role do you naturally take?',
    options: [
      { text: 'Technical builder / problem solver', value: 0 },
      { text: 'Planner / budget & strategy lead', value: 3 },
      { text: 'Presenter / designer / storyteller', value: 5 },
      { text: 'Researcher / organizer', value: 1 },
    ],
  },
  {
    id: 11,
    question: 'Which skill do you want to master in college?',
    options: [
      { text: 'Software, AI, or engineering', value: 0 },
      { text: 'Finance, accounting, or marketing', value: 3 },
      { text: 'Law, media, or visual design', value: 5 },
      { text: 'Biotech, medicine, or data research', value: 1 },
    ],
  },
  {
    id: 12,
    question: 'Where do you see yourself 5 years after graduation?',
    options: [
      { text: 'Leading engineering or R&D projects', value: 0 },
      { text: 'Managing a company or investment portfolio', value: 3 },
      { text: 'Shaping public policy, law, or media', value: 5 },
      { text: 'Improving healthcare or scientific discovery', value: 1 },
    ],
  },
];

function computeLocalFallback(answers: Record<string, string>): QuizResult {
  let science = 0;
  let commerce = 0;
  let arts = 0;
  Object.values(answers).forEach((val) => {
    const v = Number(val);
    if (v === 0 || v === 1) science += 10;
    else if (v === 3) commerce += 10;
    else if (v === 2 || v === 5) arts += 10;
    else arts += 5;
  });
  const total = science + commerce + arts || 1;
  const recommendedStream =
    science >= commerce && science >= arts ? 'Science' : commerce >= arts ? 'Commerce' : 'Arts';
  const matchPercentage = Math.round((Math.max(science, commerce, arts) * 100) / total);
  const recommendedCareer =
    recommendedStream === 'Science'
      ? 'Software Engineer'
      : recommendedStream === 'Commerce'
      ? 'Chartered Accountant'
      : 'Lawyer';
  return {
    scienceScore: Math.round((science * 100) / total),
    commerceScore: Math.round((commerce * 100) / total),
    artsScore: Math.round((arts * 100) / total),
    recommendedStream,
    recommendedCareer,
    matchPercentage,
  };
}

export function QuizPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<QuizQuestion[]>(FALLBACK_QUESTIONS);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .getQuizQuestions()
      .then((qs) => {
        if (qs.length >= 12) setQuestions(qs.slice(0, 12));
      })
      .catch(() => {
        // Fallback questions already loaded
      });
  }, []);

  const current = questions[currentIdx];
  const progress = Math.round(((currentIdx + 1) / questions.length) * 100);
  const selectedVal = answers[String(current.id)];

  const handleSelect = (value: number) => {
    const nextAnswers = { ...answers, [String(current.id)]: String(value) };
    setAnswers(nextAnswers);
    if (currentIdx < questions.length - 1) {
      setTimeout(() => setCurrentIdx((i) => i + 1), 160);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    let result: QuizResult;
    try {
      result = user ? await api.submitQuiz(answers) : await api.predictQuizGuest(answers);
    } catch {
      result = computeLocalFallback(answers);
    } finally {
      setSubmitting(false);
    }
    sessionStorage.setItem('ss_latest_result', JSON.stringify(result));
    navigate('/result', { state: { result } });
  };

  const allAnswered = questions.every((q) => answers[String(q.id)] !== undefined);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="mb-8">
        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-secondary">
          <span className="flex items-center gap-1.5 text-accent">
            <Sparkles className="h-3.5 w-3.5" />
            Question {currentIdx + 1} of {questions.length}
          </span>
          <span>{progress}% Complete</span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-muted-surface">
          <div
            className="h-full rounded-full bg-[#FF5A36] transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="bg-card rounded-3xl p-6 shadow-sm sm:p-8">
        <h1 className="text-xl font-extrabold text-mood-2 sm:text-2xl">{current.question}</h1>

        <div className="mt-6 grid gap-3">
          {current.options.map((opt) => {
            const active = selectedVal === String(opt.value);
            return (
              <button
                key={opt.text}
                type="button"
                onClick={() => handleSelect(opt.value)}
                className={`flex items-center justify-between rounded-2xl border p-4 text-left text-sm font-semibold transition-all ${
                  active
                    ? 'border-[#FF5A36] bg-accent-soft'
                    : 'border-[var(--border-subtle)] bg-mood-1 text-mood-2 hover:border-[#131D47]'
                }`}
              >
                <span>{opt.text}</span>
                {active && <CheckCircle2 className="h-5 w-5 shrink-0 text-[#FF5A36]" />}
              </button>
            );
          })}
        </div>

        <div className="mt-8 flex items-center justify-between border-t border-[var(--border-subtle)] pt-5">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold text-secondary hover:bg-muted-surface disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </button>

          {currentIdx < questions.length - 1 ? (
            <button
              type="button"
              disabled={selectedVal === undefined}
              onClick={() => setCurrentIdx((i) => i + 1)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#131D47] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-40"
            >
              Next
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={!allAnswered || submitting}
              onClick={handleSubmit}
              className="btn-accent inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-bold disabled:opacity-40"
            >
              {submitting ? 'Analyzing...' : 'Get My Stream & Career'}
              <Sparkles className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {!user && (
        <p className="mt-4 text-center text-xs text-secondary">
          Taking quiz as guest. Sign in anytime to save quiz history and download your PDF Career Guide.
        </p>
      )}
    </div>
  );
}
