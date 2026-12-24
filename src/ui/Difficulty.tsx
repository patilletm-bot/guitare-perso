/** Difficulté en barres croissantes, comme un indicateur de niveau. */
export function Difficulty({ value, max = 5 }: { value: number; max?: number }) {
  return (
    <span className="difficulty" role="img" aria-label={`Difficulté ${value} sur ${max}`}>
      {Array.from({ length: max }, (_, i) => <i key={i} className={i < value ? 'on' : ''} style={{ height: `${40 + (60 * i) / (max - 1)}%` }} />)}
    </span>
  );
}
