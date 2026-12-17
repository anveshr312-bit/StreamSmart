import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { fetchRoadmap } from '../lib/api';
import { ROADMAPS_BY_STREAM } from '../lib/mockData';
import { RoadmapStage, Stream } from '../types/api';

const STREAMS: { id: Stream; label: string }[] = [
  { id: 'SCIENCE', label: 'Science' },
  { id: 'COMMERCE', label: 'Commerce' },
  { id: 'ARTS', label: 'Arts & Humanities' },
];

export function RoadmapPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const paramStream = searchParams.get('stream')?.toUpperCase() as Stream | undefined;
  const initialStream: Stream =
    paramStream === 'COMMERCE' || paramStream === 'ARTS' || paramStream === 'SCIENCE'
      ? paramStream
      : 'SCIENCE';

  const [activeStream, setActiveStream] = useState<Stream>(initialStream);
  const [stages, setStages] = useState<RoadmapStage[]>(ROADMAPS_BY_STREAM[initialStream]);

  useEffect(() => {
    if (paramStream && (paramStream === 'SCIENCE' || paramStream === 'COMMERCE' || paramStream === 'ARTS')) {
      setActiveStream(paramStream);
    }
  }, [paramStream]);

  useEffect(() => {
    fetchRoadmap(activeStream).then(setStages);
  }, [activeStream]);

  const handleSwitch = (stream: Stream) => {
    setActiveStream(stream);
    setSearchParams({ stream });
  };

  return (
    <div className="space-y-8">
      {/* Header & Stream Switcher */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-3xl sm:text-4xl font-bold" style={{ color: 'var(--primary)' }}>
            4-Stage Career Roadmaps
          </h1>
          <p className="text-sm sm:text-base" style={{ color: 'var(--text-muted)' }}>
            A clear progression from Class 11–12 subject combinations and entrance exams to degree selection and career launch.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Select stream roadmap"
          className="inline-flex items-center gap-1 p-1.5 rounded-2xl self-start md:self-auto"
          style={{
            backgroundColor: 'var(--surface-elevated)',
            border: '1px solid var(--border-hairline)',
          }}
        >
          {STREAMS.map((s) => {
            const active = activeStream === s.id;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSwitch(s.id)}
                className="px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                style={{
                  backgroundColor: active ? 'var(--primary)' : 'transparent',
                  color: active ? 'var(--on-primary)' : 'var(--text-muted)',
                }}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4-Stage Milestone Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {stages.map((stage) => (
          <article
            key={stage.stageNumber}
            className="ss-panel p-7 flex flex-col justify-between gap-5"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <span
                  className="inline-flex items-center justify-center w-9 h-9 rounded-xl text-sm font-bold tabular-nums"
                  style={{
                    backgroundColor:
                      stage.stageNumber % 2 === 1
                        ? 'var(--surface-tint-primary)'
                        : 'var(--surface-tint-accent)',
                    color: 'var(--text)',
                  }}
                >
                  0{stage.stageNumber}
                </span>
                <span className="text-xs font-semibold tabular-nums" style={{ color: 'var(--text-subtle)' }}>
                  {stage.timeframe}
                </span>
              </div>

              <div className="space-y-1.5">
                <h2 className="font-display text-xl font-bold" style={{ color: 'var(--text)' }}>
                  {stage.title}
                </h2>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {stage.summary}
                </p>
              </div>

              <ul className="space-y-2.5 pt-2">
                {stage.keyItems.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm leading-snug">
                    <Check
                      className="w-4 h-4 mt-0.5 shrink-0"
                      style={{ color: 'var(--primary)' }}
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p
              className="pt-4 text-xs leading-relaxed"
              style={{
                borderTop: '1px solid var(--border-hairline)',
                color: 'var(--text-muted)',
              }}
            >
              <strong style={{ color: 'var(--text)' }}>Tip:</strong> {stage.actionTip}
            </p>
          </article>
        ))}
      </div>

      {/* Next Step Links */}
      <div className="ss-card p-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
          Ready to shortlist degrees and entrance tests for <strong style={{ color: 'var(--text)' }}>{activeStream}</strong>?
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to={`/degrees?stream=${activeStream}`}
            className="ss-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm whitespace-nowrap"
          >
            <span>Explore {activeStream.toLowerCase()} degrees</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
          <Link
            to="/exams"
            className="ss-btn-ghost px-5 py-2.5 text-sm whitespace-nowrap"
          >
            Check Entrance Exams
          </Link>
        </div>
      </div>
    </div>
  );
}
