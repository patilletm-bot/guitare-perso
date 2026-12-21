import type { FretNote } from '../music/scales';
import { noteName } from '../music/notes';

interface Props {
  notes: FretNote[];
  maxFret: number;
  labels: 'notes' | 'degres';
  leftHanded?: boolean;
  preferFlats?: boolean;
}

const MARKERS = [3, 5, 7, 9, 12, 15];

/** Manche horizontal : corde aiguë en haut, comme une tablature. Fondamentales en carré. */
export function Fretboard({ notes, maxFret, labels, leftHanded = false, preferFlats = false }: Props) {
  const fretW = 46, stringGap = 30, left = 34, top = 22;
  const width = left + fretW * maxFret + 20;
  const height = top + stringGap * 5 + 34;
  const fx = (fret: number) => {
    const pos = fret === 0 ? left - 16 : left + (fret - 0.5) * fretW;
    return leftHanded ? width - pos : pos;
  };
  const sy = (string: number) => top + (5 - string) * stringGap;
  const lineX = (fret: number) => (leftHanded ? width - (left + fret * fretW) : left + fret * fretW);

  return (
    <div className="fretboard-scroll" tabIndex={0} aria-label="Manche, défilable horizontalement">
      <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} role="img" aria-label={`${notes.length} positions sur le manche`}>
        {Array.from({ length: maxFret + 1 }, (_, f) => (
          <line key={f} x1={lineX(f)} x2={lineX(f)} y1={top} y2={top + stringGap * 5} stroke={f === 0 ? 'var(--text)' : 'var(--border)'} strokeWidth={f === 0 ? 5 : 2} />
        ))}
        {Array.from({ length: 6 }, (_, s) => (
          <line key={s} x1={lineX(0)} x2={lineX(maxFret)} y1={sy(s)} y2={sy(s)} stroke="var(--muted)" strokeWidth={1 + (5 - s) * 0.3} />
        ))}
        {MARKERS.filter((m) => m <= maxFret).map((m) => (
          <text key={m} x={fx(m)} y={top + stringGap * 5 + 24} fontSize="13" textAnchor="middle" fill="var(--muted)">
            {m}
          </text>
        ))}
        {notes.map((n) => {
          const label = labels === 'notes' ? noteName(n.pc, preferFlats) : n.degree;
          const cx = fx(n.fret), cy = sy(n.string);
          return (
            <g key={`${n.string}-${n.fret}`}>
              {n.isRoot ? (
                <rect x={cx - 13} y={cy - 13} width={26} height={26} rx={4} fill="var(--accent)" />
              ) : (
                <circle cx={cx} cy={cy} r={12} fill="var(--surface-2)" stroke="var(--text)" strokeWidth={1.5} />
              )}
              <text x={cx} y={cy + 4.5} fontSize="12" fontWeight="700" textAnchor="middle" fill={n.isRoot ? 'var(--accent-ink)' : 'var(--text)'}>
                {label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
