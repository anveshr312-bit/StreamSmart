import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { fetchQuizQuestions, submitQuiz } from '../lib/api';
import { QUIZ_QUESTIONS } from '../lib/mockData';
import { QuizQuestion } from '../types/api';

export function QuizPage() {
  const navigate = useNavigate();
  const { user, setLatestResult } = useAuth();
  const [questions, setQuestions] = useState<QuizQuestion[]>(QUIZ_QUESTIONS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchQuizQuestions().then(setQuestions);
  }, []);

  const currentQuestion = questions[currentIndex];
  const total = questions.length;
  const answeredCount = Object.keys(answers).length;
  const progressPercent = Math.round(((currentIndex + 1) / total) * 100);
  const selectedValue = currentQuestion ? answers[currentQuestion.id] : undefined;

  const handleSelectOption = (questionId: number, value: number) => {
    setError('');
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleNext = () => {
    if (!currentQuestion) return;
    if (answers[currentQuestion.id] === undefined) {
      setError('Please choose one option before continuing.');
      return;
    }
    setError('');
    setCurrentIndex((prev) => Math.min(total - 1, prev + 1));
  };

  const handlePrevious = () => {
    setError('');
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  };

  const handleSubmit = async () => {
    if (!currentQuestion) return;
    if (answers[currentQuestion.id] === undefined) {
      setError('Please choose an answer for the final question.');
      return;
    }

    const unanswered = questions.find((q) => answers[q.id] === undefined);
    if (unanswered) {
      setError(`Please answer Question ${unanswered.id} before submitting.`);
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const payload = {
        studentId: user?.id,
        answers: questions.map((q) => ({
          questionId: q.id,
          selectedValue: answers[q.id],
        })),
      };
      const result = await submitQuiz(payload);
      setLatestResult(result);
      navigate('/result', { state: { result } });
    } catch {
      setError('Unable to evaluate your quiz right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!currentQuestion) return null;

  const isLast = currentIndex === total - 1;

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Page Header */}
      <div className="space-y-2">
        <p className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
          {user ? `Signed in as ${user.fullName}` : 'Guest Assessment Mode'}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold" style={{ color: 'var(--primary)' }}>
          Career &amp; Stream Assessment
        </h1>
        <p className="text-sm sm:text-base" style={{ color: 'var(--text-muted)' }}>
          Answer 12 quick scenarios honestly—there are no right or wrong choices.
        </p>
      </div>

      {/* Progress Bar */}
      <div className="ss-card p-5 space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold tabular-nums">
            Question {currentIndex + 1} of {total}
          </span>
          <span className="font-semibold tabular-nums" style={{ color: 'var(--primary)' }}>
            {progressPercent}% Complete
          </span>
        </div>
        <div
          className="h-2.5 rounded-full overflow-hidden"
          style={{ backgroundColor: 'var(--surface-tint-soft)' }}
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full transition-all duration-200"
            style={{ width: `${progressPercent}%`, backgroundColor: 'var(--primary)' }}
          />
        </div>
        <div className="flex items-center justify-between text-xs" style={{ color: 'var(--text-subtle)' }}>
          <span>Topic: {currentQuestion.category}</span>
          <span className="tabular-nums">{answeredCount} of {total} answered</span>
        </div>
      </div>

      {/* Question Card */}
      <section className="ss-panel p-6 sm:p-8 space-y-6">
        <h2 className="font-display text-xl sm:text-2xl font-bold leading-snug" style={{ color: 'var(--text)' }}>
          {currentQuestion.question}
        </h2>

        <div className="space-y-3" role="radiogroup" aria-label={currentQuestion.question}>
          {currentQuestion.options.map((option) => {
            const isSelected = selectedValue === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => handleSelectOption(currentQuestion.id, option.value)}
                className="w-full text-left px-5 py-4 rounded-2xl flex items-center justify-between gap-4 cursor-pointer transition-colors"
                style={{
                  backgroundColor: isSelected
                    ? 'var(--surface-tint-primary)'
                    : 'var(--surface-elevated)',
                  border: isSelected
                    ? '2px solid var(--primary)'
                    : '1px solid var(--border-hairline)',
                  color: 'var(--text)',
                }}
              >
                <span className="text-sm sm:text-base font-medium leading-snug">
                  {option.label}
                </span>
                <span
                  className="w-5 h-5 rounded-full shrink-0 inline-flex items-center justify-center"
                  style={{
                    border: isSelected
                      ? '2px solid var(--primary)'
                      : '1.5px solid var(--text-subtle)',
                    backgroundColor: isSelected ? 'var(--primary)' : 'transparent',
                    color: isSelected ? 'var(--on-primary)' : 'var(--text)',
                  }}
                >
                  {isSelected && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
                </span>
              </button>
            );
          })}
        </div>

        {error && (
          <p
            role="alert"
            className="text-sm font-medium px-4 py-3 rounded-xl"
            style={{ backgroundColor: 'var(--surface-tint-accent)', color: 'var(--text)' }}
          >
            {error}
          </p>
        )}

        {/* Navigation Controls */}
        <div
          className="pt-4 flex items-center justify-between gap-4"
          style={{ borderTop: '1px solid var(--border-hairline)' }}
        >
          <button
            type="button"
            onClick={handlePrevious}
            disabled={currentIndex === 0}
            className="ss-btn-ghost inline-flex items-center gap-2 px-5 py-3 text-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Previous</span>
          </button>

          {!isLast ? (
            <button
              type="button"
              onClick={handleNext}
              className="ss-btn-primary inline-flex items-center gap-2 px-6 py-3 text-sm cursor-pointer"
            >
              <span>Next</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="ss-btn-accent inline-flex items-center gap-2 px-6 py-3 text-sm cursor-pointer disabled:opacity-60"
            >
              <span>{submitting ? 'Calculating...' : 'Get My Stream & Career'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
