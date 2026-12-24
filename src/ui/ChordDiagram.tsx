import type { ChordShape } from '../content/chords';

const STRING_NAMES = ['Mi grave', 'La', 'Ré', 'Sol', 'Si', 'Mi aigu'];

export function describeShape(shape: ChordShape): string {
  return shape.frets
    .map((f, i) => {
      const n = 6 - i;
      if (f < 0) return `corde ${n} (${STRING_NAMES[i]}) étouffée`;
      if (f === 0) return `corde ${n} (${STRING_NAMES[i]}) à vide`;
      return `corde ${n} (${STRING_NAMES[i]}) case ${f}, doigt ${shape.fingers[i]}`;
    })
    .join(' ; ');
}

interface Props {
  shape: ChordShape;
  leftHanded?: boolean;
  size?: number;
}

/** Schéma vertical : cordes graves à gauche (à droite en mode gaucher), sillet en haut. */
export function ChordDiagram({ shape, leftHanded = false, size = 180 }: Props) {
  const played = shape.frets.filter((f) => f > 0);
  const maxFret = Math.max(0, ...played);
  const minFret = played.length ? Math.min(...played) : 1;
  const base = maxFret <= 4 ? 1 : minFret;
  const rows = 5;
  const w = 150, h = 190, left = 28, top = 34, gapX = (w - left * 2) / 5, gapY = (h - top - 16) / rows;
  const x = (i: number) => left + (leftHanded ? 5 - i : i) * gapX;
  const y = (fret: number) => top + (fret - base + 0.5) * gapY;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={size} height={(size * h) / w} role="img" className="chord-diagram">
      <title>{`${shape.label} : ${describeShape(shape)}`}</title>
      {base === 1 ? (
        <rect x={left - 2} y={top - 5} width={gapX * 5 + 4} height={6} rx={2} fill="currentColor" />
      ) : (
        <text x={leftHanded ? w - 4 : 4} y={top + gapY * 0.6} fontSize="13" fill="currentColor" textAnchor={leftHanded ? 'end' : 'start'}>
          {base}
        </text>
      )}
      {Array.from({ length: rows + 1 }, (_, r) => (
        <line key={`f${r}`} x1={left} x2={left + gapX * 5} y1={top + r * gapY} y2={top + r * gapY} stroke="var(--line)" strokeWidth={1.5} />
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <line key={`s${i}`} x1={x(i)} x2={x(i)} y1={top} y2={top + rows * gapY} stroke="var(--string)" strokeWidth={1 + (5 - i) * 0.3} />
      ))}
      {shape.frets.map((f, i) =>
        f <= 0 ? (
          <text key={`o${i}`} x={x(i)} y={top - 12} fontSize="15" textAnchor="middle" fill={f < 0 ? 'var(--danger)' : 'var(--text)'}>
            {f < 0 ? '×' : '○'}
          </text>
        ) : null,
      )}
      {shape.barre && (
        <rect
          x={Math.min(x(shape.barre.fromString), x(shape.barre.toString)) - 9}
          y={y(shape.barre.fret) - 9}
          width={Math.abs(x(shape.barre.toString) - x(shape.barre.fromString)) + 18}
          height={18}
          rx={9}
          fill="var(--accent)"
        />
      )}
      {shape.frets.map((f, i) =>
        f > 0 ? (
          <g key={`d${i}`}>
            <circle cx={x(i)} cy={y(f)} r={10.5} fill="var(--accent)" />
            <text x={x(i)} y={y(f) + 5} fontSize="13" fontWeight="700" textAnchor="middle" fill="var(--accent-ink)">
              {shape.fingers[i] || ''}
            </text>
          </g>
        ) : null,
      )}
    </svg>
  );
}
