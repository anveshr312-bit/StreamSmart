import { Stream } from '../types/api';

export function StreamIllustration({ stream }: { stream: Stream }) {
  if (stream === 'SCIENCE') {
    return (
      <svg viewBox="0 0 120 76" className="w-full h-16" aria-hidden="true">
        <circle cx="34" cy="40" r="20" fill="var(--surface-tint-primary)" />
        <circle cx="34" cy="40" r="10" fill="var(--primary)" />
        <rect x="64" y="18" width="34" height="34" rx="10" fill="var(--accent)" opacity="0.85" />
        <circle cx="81" cy="35" r="6" fill="var(--on-accent)" />
        <path
          d="M16 62 L52 62"
          stroke="var(--text)"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.35"
        />
      </svg>
    );
  }

  if (stream === 'COMMERCE') {
    return (
      <svg viewBox="0 0 120 76" className="w-full h-16" aria-hidden="true">
        <rect x="20" y="38" width="16" height="24" rx="6" fill="var(--primary)" opacity="0.7" />
        <rect x="44" y="24" width="16" height="38" rx="6" fill="var(--primary)" />
        <rect x="68" y="14" width="16" height="48" rx="6" fill="var(--accent)" />
        <circle cx="96" cy="26" r="11" fill="var(--surface-tint-accent)" stroke="var(--accent)" strokeWidth="2.5" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 120 76" className="w-full h-16" aria-hidden="true">
      <polygon points="36,14 58,56 14,56" fill="var(--accent)" opacity="0.85" />
      <circle cx="78" cy="38" r="19" fill="var(--primary)" opacity="0.85" />
      <circle cx="78" cy="38" r="8" fill="var(--background)" />
      <rect x="52" y="54" width="44" height="6" rx="3" fill="var(--text)" opacity="0.25" />
    </svg>
  );
}
