interface CircularProgressProps {
  value: number;
  size?: number;
  strokeWidth?: number;
  tone?: 'primary' | 'accent' | 'text';
  label?: string;
}

export function CircularProgress({
  value,
  size = 64,
  strokeWidth = 6,
  tone = 'primary',
  label,
}: CircularProgressProps) {
  const clamped = Math.max(0, Math.min(100, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    tone === 'accent'
      ? 'var(--accent)'
      : tone === 'text'
        ? 'var(--text)'
        : 'var(--primary)';

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      aria-label={label ? `${label}: ${clamped}%` : `${clamped}%`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border-hairline)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute text-xs font-semibold tabular-nums" style={{ color: 'var(--text)' }}>
        {clamped}%
      </span>
    </div>
  );
}
