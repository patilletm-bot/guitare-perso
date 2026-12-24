import type { ReactNode } from 'react';

/** Anneau de progression. `ratio` va de 0 à 1. */
export function Ring({ ratio, children, className = '', stroke = 9 }: { ratio: number; children?: ReactNode; className?: string; stroke?: number }) {
  const r = 50 - stroke / 2;
  const len = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(1, ratio));
  return (
    <div className={`ring ${className}`}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--surface-3)" strokeWidth={stroke} />
        {p > 0 && <circle className="ring-value" cx="50" cy="50" r={r} fill="none" stroke="var(--accent)" strokeWidth={stroke} strokeLinecap="round" strokeDasharray={`${p * len} ${len}`} transform="rotate(-90 50 50)" />}
      </svg>
      <div className="ring-content">{children}</div>
    </div>
  );
}
