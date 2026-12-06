import { useEffect, useState } from 'react';

export function ScoreRing({ score }: { score: number }) {
  const [animated, setAnimated] = useState(0);
  const r = 84;
  const c = 2 * Math.PI * r;
  const offset = c - (animated / 100) * c;
  const color = score >= 75 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444';

  useEffect(() => {
    const t = setTimeout(() => setAnimated(score), 150);
    return () => clearTimeout(t);
  }, [score]);

  return (
    <div className="relative flex h-48 w-48 items-center justify-center">
      <svg className="h-48 w-48 -rotate-90" viewBox="0 0 200 200">
        <circle
          cx="100"
          cy="100"
          r={r}
          fill="none"
          strokeWidth="14"
          className="stroke-slate-200 dark:stroke-slate-800"
        />
        <circle
          cx="100"
          cy="100"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1.4s cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-5xl font-extrabold tabular-nums text-slate-900 dark:text-white">
          {animated}
          <span className="text-2xl">%</span>
        </span>
        <span className="mt-1 text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
          Match Score
        </span>
      </div>
    </div>
  );
}
