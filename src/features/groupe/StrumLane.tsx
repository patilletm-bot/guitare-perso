import { stepsPerBar, meterOf, type Style } from './grid';
import { PATTERNS } from './patterns';

/** Cases de rythme d'une mesure : croches en 4/4 (« 1 et 2 et … »), croches en 6/8. */
export function strumSlots(style: Style): { label: string; strum: 'D' | 'U' | null; steps: number }[] {
  const n = stepsPerBar(meterOf(style));
  const p = PATTERNS[style];
  if (n === 6) return p.strum.map((s, i) => ({ label: String(i + 1), strum: s, steps: 1 }));
  return Array.from({ length: 8 }, (_, i) => ({ label: i % 2 === 0 ? String(i / 2 + 1) : 'et', strum: p.strum[i * 2] ?? null, steps: 2 }));
}

/** Rythme animé : les coups ↓ ↑ de la mesure, la case en cours s'allume en mesure. */
export function StrumLane({ style, step }: { style: Style; step: number | null }) {
  const slots = strumSlots(style);
  const current = step === null ? -1 : Math.floor(step / slots[0]!.steps);
  return (
    <ol className="strum-lane" aria-label="Rythme de grattage">
      {slots.map((s, i) => (
        <li key={i} className={`${i === current ? 'on' : ''}${s.strum ? '' : ' rest'}`} aria-current={i === current ? 'true' : undefined}>
          <span className="strum-arrow" aria-label={s.strum === 'D' ? 'vers le bas' : s.strum === 'U' ? 'vers le haut' : 'pas de coup'}>
            {s.strum === 'D' ? '↓' : s.strum === 'U' ? '↑' : '·'}
          </span>
          <span className="strum-count">{s.label}</span>
        </li>
      ))}
    </ol>
  );
}
